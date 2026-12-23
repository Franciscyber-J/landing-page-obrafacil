// De onde vem o conteúdo das páginas prontas: o Firestore (leitura pública pela API REST, sem chave, igual ao
// site no navegador) ou, só para testar no computador, as pastas locais do gestao_obras.

import fs from 'node:fs';
import path from 'node:path';
import { IDIOMAS } from '../../src/i18n/idiomas.js';
import { IDIOMAS_AJUDA } from '../../src/ajuda/idiomas.js';
import {
    artigoDoIdiomaValido, artigoParaPagina, caminhoDoCabecalho, caminhoDosArtigos, indiceValido, lerIndicePublicado,
} from '../../src/ajuda/formato.js';
import { whatsappValido } from '../../src/atendimento/grupos.js';
import { DOCUMENTOS, PROJETO, lerCampos, textoNaCadeia, versoesDoDocumento } from '../../src/legal/firestore.js';
import { cadeia } from '../../src/i18n/idiomas.js';
import { compararVersoes, versaoValida } from '../../src/legal/escolha.js';

const BASE = `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents`;

async function lerJson(url) {
    const resposta = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status} ao ler ${url.replace(BASE, '')}`);
    return resposta.json();
}

// ---------- Central de Ajuda ----------
// Formato novo, um documento por idioma (src/ajuda/formato.js): de cada idioma, o cabeçalho, o índice (as partes que o
// cabeçalho lista, juntas; ou o índice inteiro, se ele não listar) e os artigos daquele idioma. A data do índice
// (sitemap) é a da parte gravada por último.
// Resultado: { indices: { <idioma>: índice }, indicesAtualizados: { <idioma>: data },
//              artigos: { <idioma>: Map(id → artigo no formato das páginas) }, atualizados: { <idioma>: Map(id → data) } }
// O artigo no formato das páginas tem o conteúdo inteiro no idioma e o endereço (slug) nos outros
// (formato.js, artigoParaPagina), como o site recebe no navegador.

// Guarda o artigo lido de um idioma, conferido.
function guardarArtigo(saida, idioma, doc, data) {
    if (!doc?.id || !artigoDoIdiomaValido(doc, doc.id, idioma)) {
        console.warn(`  artigo fora do formato em ${caminhoDosArtigos(idioma)} (${doc?.id ?? 'sem id'}): ignorado.`);
        return;
    }
    saida.artigos[idioma].set(doc.id, artigoParaPagina(doc));
    saida.atualizados[idioma].set(doc.id, data ?? null);
}

async function ajudaDoFirestore() {
    const saida = { indices: {}, indicesAtualizados: {}, artigos: {}, atualizados: {} };
    const datas = new Map(); // caminho -> updateTime
    const lerDocumento = async (caminho) => {
        try {
            const corpo = await lerJson(`${BASE}/${caminho}`);
            datas.set(caminho, corpo.updateTime ?? null);
            return lerCampos(corpo.fields);
        } catch (erro) {
            if (/HTTP 404/.test(erro.message)) return null;
            throw erro;
        }
    };
    for (const idioma of IDIOMAS_AJUDA) {
        const cabecalho = await lerDocumento(caminhoDoCabecalho(idioma));
        if (!cabecalho) continue; // nada publicado neste idioma
        const { indice, caminhos } = await lerIndicePublicado(idioma, lerDocumento, cabecalho);
        if (!indiceValido(indice, idioma)) throw new Error(`índice da Central em formato inesperado (${idioma})`);
        saida.indices[idioma] = indice;
        saida.indicesAtualizados[idioma] = maisRecente(caminhos.map((c) => datas.get(c)));
        saida.artigos[idioma] = new Map();
        saida.atualizados[idioma] = new Map();
        let pagina = '';
        do {
            const lista = await lerJson(`${BASE}/${caminhoDosArtigos(idioma)}?pageSize=100${pagina ? `&pageToken=${encodeURIComponent(pagina)}` : ''}`);
            for (const d of lista.documents ?? []) guardarArtigo(saida, idioma, lerCampos(d.fields), d.updateTime);
            pagina = lista.nextPageToken ?? '';
        } while (pagina);
    }
    return saida;
}

// A data mais recente de uma lista (datas ISO do Firestore ou do arquivo; null fica de fora).
function maisRecente(datas) {
    return datas.filter(Boolean).sort().pop() ?? null;
}

// Pasta gravada pelo publicador do gestao_obras (node bin/publicar.mjs --saida <pasta>), com as mesmas pastas do
// Firestore: ajuda_idiomas/<idioma>.json, ajuda_idiomas/<idioma>/partes/indice-<hash>-<n>.json (e partes/indice.json,
// enquanto couber) e .../artigos/<id>.json.
async function ajudaLocal(pasta) {
    const ler = (arq) => JSON.parse(fs.readFileSync(arq, 'utf8'));
    const data = (arq) => fs.statSync(arq).mtime.toISOString();
    const arquivo = (caminho) => path.join(pasta, ...`${caminho}.json`.split('/'));
    const lerDocumento = async (caminho) => (fs.existsSync(arquivo(caminho)) ? ler(arquivo(caminho)) : null);
    const saida = { indices: {}, indicesAtualizados: {}, artigos: {}, atualizados: {} };
    for (const idioma of IDIOMAS_AJUDA) {
        const cabecalho = await lerDocumento(caminhoDoCabecalho(idioma));
        if (!cabecalho) continue;
        const { indice, caminhos } = await lerIndicePublicado(idioma, lerDocumento, cabecalho);
        if (!indiceValido(indice, idioma)) throw new Error(`índice da Central em formato inesperado (${idioma})`);
        saida.indices[idioma] = indice;
        saida.indicesAtualizados[idioma] = maisRecente(caminhos.filter((c) => fs.existsSync(arquivo(c))).map((c) => data(arquivo(c))));
        saida.artigos[idioma] = new Map();
        saida.atualizados[idioma] = new Map();
        const pastaArtigos = path.join(pasta, ...caminhoDosArtigos(idioma).split('/'));
        if (!fs.existsSync(pastaArtigos)) continue;
        for (const nome of fs.readdirSync(pastaArtigos).filter((n) => n.endsWith('.json'))) {
            const arq = path.join(pastaArtigos, nome);
            guardarArtigo(saida, idioma, ler(arq), data(arq));
        }
    }
    return saida;
}

export async function lerAjuda({ local = null } = {}) {
    const ajuda = local ? await ajudaLocal(local) : await ajudaDoFirestore();
    if (!Object.keys(ajuda.indices).length) throw new Error('nenhum índice da Central publicado');
    return ajuda;
}

// ---------- Termos e Política ----------
// Resultado: { termos: { <idioma do site>: { documento, idioma, atual, proxima } }, privacidade: {...} }

async function legalDoFirestore() {
    const saida = {};
    for (const documento of DOCUMENTOS) {
        saida[documento] = {};
        const escolha = await versoesDoDocumento(documento);
        if (!escolha) continue;
        for (const { codigo } of IDIOMAS) {
            // Idioma que a versão em vigor ainda não traz: o texto do primeiro idioma da cadeia (a página avisa).
            const lido = await textoNaCadeia(documento, escolha.atual.versao, codigo);
            if (!lido) continue;
            saida[documento][codigo] = {
                documento,
                idioma: codigo,
                atual: { versao: lido.versao, texto: lido.texto, vigenteDesde: escolha.atual.vigenteDesde, idioma: lido.idioma },
                proxima: escolha.proxima,
            };
        }
    }
    return saida;
}

// Pasta legal/ do gestao_obras: a versão mais nova de cada documento, sem data (como o "npm run dev" mostra).
function legalLocal(pasta) {
    const saida = {};
    for (const documento of DOCUMENTOS) {
        saida[documento] = {};
        const dir = path.join(pasta, documento);
        if (!fs.existsSync(dir)) continue;
        const versao = fs.readdirSync(dir).filter(versaoValida).sort(compararVersoes).pop();
        if (!versao) continue;
        for (const { codigo } of IDIOMAS) {
            const doTexto = cadeia(codigo).find((c) => fs.existsSync(path.join(dir, versao, `${c}.md`)));
            if (!doTexto) continue;
            saida[documento][codigo] = {
                documento,
                idioma: codigo,
                atual: { versao, texto: fs.readFileSync(path.join(dir, versao, `${doTexto}.md`), 'utf8'), vigenteDesde: null, idioma: doTexto },
                proxima: null,
            };
        }
    }
    return saida;
}

export async function lerLegal({ local = null } = {}) {
    return local ? legalLocal(local) : legalDoFirestore();
}

// ---------- Atendimento ----------
// O número do WhatsApp e os grupos de países, gravados em cada página pronta: o navegador de quem visita não precisa chamar
// o Firestore para isso (src/atendimento/estado.js). Só o que o site usa sai daqui: { whatsapp, paises }, ou null quando não
// há número válido (a página lê no navegador, como antes).
export async function lerAtendimento({ local = null, ler = lerJson } = {}) {
    if (local) {
        const dados = JSON.parse(fs.readFileSync(local, 'utf8'));
        const whatsapp = whatsappValido(dados.whatsapp);
        return whatsapp ? { whatsapp, paises: dados.paises ?? null } : null;
    }
    const documento = async (nome) => {
        try {
            return lerCampos((await ler(`${BASE}/configuracoes/${nome}`)).fields);
        } catch (erro) {
            if (/HTTP 404/.test(erro.message)) return null;
            throw erro;
        }
    };
    const [suporte, paises] = await Promise.all([documento('suporte_publico'), documento('atendimento_paises')]);
    const whatsapp = whatsappValido(suporte?.whatsapp);
    if (!whatsapp) return null;
    const grupos = paises && Object.fromEntries(['so_whatsapp', 'os_dois', 'so_chat', 'padrao'].filter((k) => k in paises).map((k) => [k, paises[k]]));
    return { whatsapp, paises: grupos };
}

// O que fazer com o que foi lido: erros (o build para) e avisos. Central e Termos são obrigatórios; só com
// semFirestore (teste sem internet) a falta deles vira aviso. Idioma sem texto dos Termos é só aviso (a página
// daquele idioma fica sem versão pronta e o site lê o texto no navegador).
export function conferirFontes({ ajuda, erroAjuda = null, legal, erroLegal = null, semFirestore = false }) {
    const erros = [];
    const avisos = [];
    const falta = (texto) => (semFirestore ? avisos : erros).push(texto);
    const temArtigos = Object.values(ajuda?.artigos ?? {}).some((lista) => lista?.size);
    if (erroAjuda || !ajuda || !Object.keys(ajuda.indices ?? {}).length || !temArtigos) {
        falta(`Central de Ajuda não lida (${erroAjuda?.message ?? 'nada publicado'}): sem páginas prontas dos artigos e fora do sitemap.`);
    } else {
        // Cada idioma da Central (src/ajuda/idiomas.js) tem de estar publicado: sem ele, as páginas da Central daquele
        // idioma ficariam fora do pacote e o site mostraria "nada publicado". É o caso de gerar o site antes de o
        // publicador gravar os idiomas novos.
        const faltam = IDIOMAS_AJUDA.filter((i) => !ajuda.indices[i] || !ajuda.artigos[i]?.size);
        if (faltam.length) {
            falta(`Central de Ajuda sem ${faltam.length} idioma(s) publicado(s) (${faltam.join(', ')}): publique os artigos (gestao_obras, publicador) antes de gerar o site.`);
        }
    }
    if (erroLegal) {
        falta(`Termos e Política não lidos (${erroLegal.message}): sem páginas prontas.`);
    } else {
        for (const documento of DOCUMENTOS) {
            const idiomas = Object.keys(legal?.[documento] ?? {});
            if (!idiomas.length) falta(`${documento}: nenhum texto publicado; sem páginas prontas.`);
            else {
                const faltam = IDIOMAS.map((i) => i.codigo).filter((c) => !idiomas.includes(c));
                if (faltam.length) avisos.push(`${documento}: sem texto em ${faltam.join(', ')}; essas páginas não ficam prontas.`);
                const emOutro = idiomas.filter((c) => legal[documento][c]?.atual?.idioma && legal[documento][c].atual.idioma !== c);
                if (emOutro.length) avisos.push(`${documento}: a versão em vigor ainda não tem ${emOutro.join(', ')}; essas páginas mostram o texto de outro idioma da cadeia, com aviso.`);
            }
        }
    }
    return { erros, avisos };
}
