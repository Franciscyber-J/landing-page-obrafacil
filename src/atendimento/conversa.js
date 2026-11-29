// A conversa com o Max no site, sem React e sem Firebase: o servidor entra como parâmetro (servidor.js no site,
// simulado.js no "npm run dev" e nos testes). Testada em conversa.test.js com o servidor simulado.
//
// Regras (pedido do Francis, 18/11/2026):
//   - texto de 1 a 1000 caracteres depois de tirar os espaços das pontas, conferido antes de enviar;
//   - uma mensagem por vez: enquanto o Max responde, nada sai (o botão fica desligado e um segundo envio é ignorado);
//   - a mesma mensagem logo em seguida (10 minutos, como no servidor) não sai de novo;
//   - erro: a mensagem volta para o campo, com o aviso traduzido, e nada se perde;
//   - as mensagens ficam só na memória da página (nada no localStorage, no console nem no analytics).
//
// Equipe (decisão do Francis, 29/11/2026): o atendimento é 100% pela IA, mas uma pessoa da equipe pode assumir a
// conversa pelo painel do app. Assumida, o servidor aceita a mensagem sem resposta (equipe: true) e o Max fica calado;
// a resposta da pessoa chega pela function maxChatSiteNovas, que a página pergunta de tempos em tempos só enquanto
// está aberta e visível (acompanharEquipe, abaixo). Recarregar a página começa outra conversa na tela.

export const TEXTO_MAXIMO = 1000;
export const REPETIDA_MS = 10 * 60 * 1000;
export const MOTIVOS = ['limite', 'desligado', 'teto', 'ocupada', 'pais_whatsapp'];

// A mesma limpeza do servidor (textoDoChat em functions/src/ia/maxAtendimentoRegras.ts): saem os caracteres de
// controle (menos a quebra de linha e o tab), os invisíveis de direção do texto e os de largura zero; o tab vira
// espaço e mais de duas quebras de linha seguidas viram duas. O tamanho conta depois da limpeza, como lá.
// eslint-disable-next-line no-control-regex
const CONTROLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;

// O texto que pode ir para o servidor, ou null (vazio ou longo demais).
export function textoParaEnviar(bruto) {
    if (typeof bruto !== 'string') return null;
    const texto = bruto.replace(/\r\n?/g, '\n').replace(CONTROLE, '').replace(/\t/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (texto.length < 1 || texto.length > TEXTO_MAXIMO) return null;
    return texto;
}

// Comparação da mensagem repetida, a mesma do servidor: sem diferença de maiúsculas, espaços e pontuação do fim.
export function resumoDaMensagem(texto) {
    return String(texto).toLocaleLowerCase('und').replace(/\s+/g, ' ').replace(/[\s.!?…。！？,;:]+$/u, '').trim();
}

// Erro do servidor → o aviso que a pessoa vê. Os códigos são os do protocolo das functions chamáveis (onCall).
export function tipoDoErro(erro) {
    const codigo = String(erro?.code ?? '').replace(/^functions\//, '');
    if (codigo === 'unavailable' || erro?.semInternet) return 'rede';
    if (codigo === 'resource-exhausted') return 'limite';
    return 'geral';
}

let proximoId = 0;
const novoId = () => `m${++proximoId}`;

// Quanto a página pergunta pelas respostas da equipe (maxChatSiteNovas). Com a conversa assumida: a cada 8 s. Sem a
// equipe, a pessoa pode assumir a qualquer momento depois da última mensagem: a cada 15 s nos 2 primeiros minutos, a
// cada 30 s até 10 minutos, e depois para (volta na próxima mensagem). Página escondida (outra aba, celular
// bloqueado): não pergunta, só espera voltar. Cada pergunta custa 1 leitura no servidor quando não há novidade.
export const ACOMPANHAR = Object.freeze({
    comEquipeMs: 8_000,
    inicioMs: 15_000,
    depoisMs: 30_000,
    inicioDuraMs: 2 * 60_000,
    paraDepoisMs: 10 * 60_000,
    // A mesma resposta pode voltar (a pergunta seguinte começa um pouco antes): o id evita a repetida na tela.
    sobraMs: 30_000,
});

// O intervalo até a próxima pergunta, ou null para parar.
export function proximaPergunta({ equipe, desdeAtividadeMs }) {
    if (equipe) return ACOMPANHAR.comEquipeMs;
    if (desdeAtividadeMs >= ACOMPANHAR.paraDepoisMs) return null;
    return desdeAtividadeMs < ACOMPANHAR.inicioDuraMs ? ACOMPANHAR.inicioMs : ACOMPANHAR.depoisMs;
}

// servidor.enviar({ texto, idioma, pais }) → { conversaId, resposta, motivo?, equipe?, agora_ms? } ou lança erro.
// servidor.novidades({ desde_ms }) → { equipe, mensagens: [{ id, texto, em_ms }], agora_ms } (opcional: sem ele, a
// página não acompanha a equipe). aoMudar(estado) é chamado a cada mudança (o componente redesenha).
// relogio (setTimeout/clearTimeout) e visivel() entram como parâmetro para os testes.
export function criarConversa({
    servidor, idioma, pais = null, agora = () => Date.now(), aoMudar = () => {},
    relogio = { setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (id) => clearTimeout(id) },
    visivel = () => typeof document === 'undefined' || document.visibilityState !== 'hidden',
}) {
    let estado = { mensagens: [], esperando: false, erro: null, motivo: null, equipe: false };
    let ultima = null; // { resumo, em }
    // Acompanhamento da equipe: a hora do servidor de onde perguntar, a última atividade (hora local) e o relógio.
    let desdeServidor = null;
    let atividadeEm = 0;
    let proxima = null;
    let perguntando = false;
    const vistas = new Set();

    const mudar = (parcial) => {
        estado = { ...estado, ...parcial };
        aoMudar(estado);
    };

    // Devolve { enviado: true } ou { enviado: false, devolver: texto } (o texto volta para o campo).
    async function enviar(bruto) {
        if (estado.esperando) return { enviado: false, ignorado: true };
        const texto = textoParaEnviar(bruto);
        if (!texto) return { enviado: false, devolver: typeof bruto === 'string' ? bruto : '', ignorado: true };
        const resumo = resumoDaMensagem(texto);
        if (ultima && ultima.resumo === resumo && agora() - ultima.em < REPETIDA_MS) {
            mudar({ erro: 'repetida' });
            return { enviado: false, devolver: bruto };
        }

        const minha = { id: novoId(), autor: 'pessoa', texto };
        mudar({ mensagens: [...estado.mensagens, minha], esperando: true, erro: null, motivo: null });
        try {
            const saida = await servidor.enviar({ texto, idioma, pais });
            ultima = { resumo, em: agora() };
            const motivo = MOTIVOS.includes(saida?.motivo) ? saida.motivo : null;
            const resposta = typeof saida?.resposta === 'string' && saida.resposta.trim() ? saida.resposta : null;
            if (!motivo && saida?.equipe === true) {
                // Conversa com uma pessoa da equipe: a mensagem foi aceita e a resposta vem pelo acompanhamento.
                mudar({ esperando: false, equipe: true });
                acompanhar(saida.agora_ms);
                return { enviado: true };
            }
            if (motivo) {
                // Limite, Max desligado, teto, outra resposta em andamento ou país do WhatsApp: a mensagem não foi
                // respondida e volta para o campo (dá para mandar de novo depois, ou copiar para o WhatsApp).
                ultima = null;
                mudar({ mensagens: estado.mensagens.filter((m) => m.id !== minha.id), esperando: false, motivo });
                return { enviado: false, devolver: bruto };
            }
            if (!resposta) throw Object.assign(new Error('resposta vazia'), { code: 'internal' });
            mudar({ mensagens: [...estado.mensagens, { id: novoId(), autor: 'max', texto: resposta }], esperando: false });
            acompanhar(saida.agora_ms);
            return { enviado: true };
        } catch (erro) {
            mudar({
                mensagens: estado.mensagens.filter((m) => m.id !== minha.id),
                esperando: false,
                erro: tipoDoErro(erro),
            });
            return { enviado: false, devolver: bruto };
        }
    }

    // Começa (ou recomeça) a perguntar pelas respostas da equipe, a partir da hora do servidor da última mensagem.
    function acompanhar(agoraServidor) {
        if (typeof servidor.novidades !== 'function' || typeof agoraServidor !== 'number') return;
        if (desdeServidor === null || agoraServidor > desdeServidor) desdeServidor = agoraServidor;
        atividadeEm = agora();
        agendar();
    }

    function agendar() {
        if (proxima !== null) relogio.clearTimeout(proxima);
        proxima = null;
        const ms = proximaPergunta({ equipe: estado.equipe, desdeAtividadeMs: agora() - atividadeEm });
        if (ms !== null) proxima = relogio.setTimeout(perguntar, ms);
    }

    async function perguntar() {
        proxima = null;
        if (perguntando) return;
        // Página escondida: não pergunta; tenta de novo no próximo intervalo (o prazo de 10 minutos continua contando).
        if (!visivel()) {
            agendar();
            return;
        }
        perguntando = true;
        try {
            const r = await servidor.novidades({ desde_ms: Math.max(0, desdeServidor - ACOMPANHAR.sobraMs) });
            const novas = (Array.isArray(r?.mensagens) ? r.mensagens : [])
                .filter((m) => m && typeof m.id === 'string' && typeof m.texto === 'string' && m.texto.trim() && !vistas.has(m.id));
            novas.forEach((m) => vistas.add(m.id));
            if (typeof r?.agora_ms === 'number' && r.agora_ms > desdeServidor) desdeServidor = r.agora_ms;
            if (novas.length) atividadeEm = agora();
            const equipe = r?.equipe === true;
            if (novas.length || equipe !== estado.equipe) {
                mudar({
                    equipe,
                    mensagens: [...estado.mensagens, ...novas.map((m) => ({ id: `e_${m.id}`, autor: 'equipe', texto: m.texto }))],
                });
            }
        } catch {
            // Falha de rede ou do servidor: nada muda na tela; a próxima pergunta tenta de novo.
        } finally {
            perguntando = false;
        }
        agendar();
    }

    return {
        enviar,
        estado: () => estado,
        limparAviso: () => mudar({ erro: null, motivo: null }),
        // A página voltou a ficar visível: pergunta logo, se estiver acompanhando.
        voltouAVer: () => {
            if (proxima !== null && visivel()) {
                relogio.clearTimeout(proxima);
                perguntar();
            }
        },
        parar: () => {
            if (proxima !== null) relogio.clearTimeout(proxima);
            proxima = null;
        },
    };
}
