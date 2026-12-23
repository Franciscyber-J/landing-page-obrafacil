// Registro mínimo do aceite de cookies (decisão do Francis, 23/12/2026, 07h12): um código aleatório, a data, a versão do
// aviso e a escolha. Sem IP, sem conta, sem aparelho, sem idioma: nada que diga quem é a pessoa.
//
// Hoje o registro fica só no aparelho. A function que o guarda no servidor está descrita em
// docs/site/REGISTRO_DO_ACEITE.md e ainda não existe: com ENDERECO vazio nada é enviado, e nada falha. Quando ela existir,
// é preencher ENDERECO (e liberar o endereço no connect-src do .htaccess, se for outro domínio).

// Muda quando o texto do aviso muda em qualquer idioma (src/legal/aceite.test.js confere a IMPRESSAO e manda trocar).
export const VERSAO_DO_AVISO = '2026-10-27';
export const IMPRESSAO_DO_AVISO = '1c567935caa386fe';
export const ENDERECO = '';

const CHAVE = 'obrafacil:aceite';

export function codigoAleatorio(cripto = globalThis.crypto) {
    if (cripto?.randomUUID) return cripto.randomUUID();
    return [...cripto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// O registro que vale: o código continua o mesmo quando a pessoa muda de ideia (é a mesma escolha, atualizada).
export function montarRegistro(aceito, anterior, agora = new Date(), novoCodigo = codigoAleatorio) {
    return { codigo: anterior?.codigo ?? novoCodigo(), data: agora.toISOString(), versao: VERSAO_DO_AVISO, escolha: aceito ? 'aceito' : 'recusado' };
}

export function lerRegistro(guarda = globalThis.localStorage) {
    try {
        const r = JSON.parse(guarda.getItem(CHAVE));
        return r && typeof r.codigo === 'string' ? r : null;
    } catch {
        return null;
    }
}

function guardar(registro, guarda) {
    try {
        guarda.setItem(CHAVE, JSON.stringify(registro));
    } catch {
        // sem permissão para guardar: vale só nesta visita
    }
}

// Envia só os quatro campos. Falhou (sem internet, function fora do ar): fica "pendente" e vai na próxima visita.
async function enviar(registro, { guarda, endereco, buscar }) {
    if (!endereco) return false;
    const { codigo, data, versao, escolha } = registro;
    try {
        const r = await buscar(endereco, {
            method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
            headers: { 'content-type': 'application/json' }, body: JSON.stringify({ codigo, data, versao, escolha }),
        });
        if (!r.ok) throw new Error(String(r.status));
        guardar({ codigo, data, versao, escolha }, guarda);
        return true;
    } catch {
        guardar({ ...registro, pendente: true }, guarda);
        return false;
    }
}

const doNavegador = () => ({ guarda: globalThis.localStorage, endereco: ENDERECO, buscar: (...a) => fetch(...a) });

export function registrarAceite(aceito, meios) {
    let m;
    try {
        m = meios ?? doNavegador();
    } catch {
        return Promise.resolve(false); // armazenamento proibido (janela protegida): vale só nesta visita
    }
    const registro = montarRegistro(aceito, lerRegistro(m.guarda));
    guardar(registro, m.guarda);
    return enviar(registro, m);
}

// Na abertura do site: manda o que ficou pendente.
export function reenviarPendente(meios) {
    let m;
    try {
        m = meios ?? doNavegador();
    } catch {
        return Promise.resolve(false);
    }
    const r = lerRegistro(m.guarda);
    return r?.pendente && m.endereco ? enviar(r, m) : Promise.resolve(false);
}
