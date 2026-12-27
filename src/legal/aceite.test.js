import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { IMPRESSAO_DO_AVISO, VERSAO_DO_AVISO, lerRegistro, registrarAceite, reenviarPendente } from './registroDoAceite.js';

const guardaDeTeste = () => {
    const m = new Map();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};

test('a versão do aviso acompanha o texto dele nos idiomas', () => {
    const pasta = new URL('../i18n/textos/', import.meta.url);
    const textos = fs.readdirSync(pasta).filter((a) => a.endsWith('.json')).sort()
        .map((a) => [a, JSON.parse(fs.readFileSync(new URL(a, pasta), 'utf8')).cookies ?? null]);
    const agora = createHash('sha256').update(JSON.stringify(textos)).digest('hex').slice(0, 16);
    assert.equal(agora, IMPRESSAO_DO_AVISO, `O texto do aviso de cookies mudou: ponha a data de hoje em VERSAO_DO_AVISO (era ${VERSAO_DO_AVISO}) e "${agora}" em IMPRESSAO_DO_AVISO (src/legal/registroDoAceite.js).`);
    assert.match(VERSAO_DO_AVISO, /^\d{4}-\d{2}-\d{2}$/);
});

test('o registro tem só o código, a data, a versão e a escolha, e o código continua quando a pessoa muda de ideia', async () => {
    const guarda = guardaDeTeste();
    await registrarAceite(true, { guarda, endereco: '', buscar: () => assert.fail('nada é enviado sem endereço') });
    const um = lerRegistro(guarda);
    assert.deepEqual(Object.keys(um).sort(), ['codigo', 'data', 'escolha', 'versao']);
    assert.equal(um.escolha, 'aceito');
    await registrarAceite(false, { guarda, endereco: '', buscar: () => assert.fail('nada é enviado sem endereço') });
    assert.equal(lerRegistro(guarda).escolha, 'recusado');
    assert.equal(lerRegistro(guarda).codigo, um.codigo);
});

test('com a function: envia os quatro campos; se falhar, fica pendente e vai depois', async () => {
    const guarda = guardaDeTeste();
    const enviados = [];
    const meios = (ok) => ({ guarda, endereco: 'https://x/registro', buscar: async (u, o) => { enviados.push(JSON.parse(o.body)); return { ok, status: ok ? 200 : 503 }; } });
    assert.equal(await registrarAceite(true, meios(false)), false);
    assert.equal(lerRegistro(guarda).pendente, true);
    assert.equal(await reenviarPendente(meios(true)), true);
    assert.equal(lerRegistro(guarda).pendente, undefined);
    assert.equal(await reenviarPendente(meios(true)), false);
    for (const e of enviados) assert.deepEqual(Object.keys(e).sort(), ['codigo', 'data', 'escolha', 'versao']);
    assert.equal(enviados.length, 2);
});

// A tag do Google numa página de mentira: o que é baixado e o que fica de cookie em cada escolha.
function pagina({ escolha = null, cookies = '', idioma = 'pt-BR', versao = null } = {}) {
    const baixados = []; const ouvintes = {}; const jarra = new Map(cookies.split(';').filter(Boolean).map((c) => c.trim().split('=')));
    const local = guardaDeTeste();
    if (escolha) local.setItem('obrafacil:cookies', escolha);
    if (versao) local.setItem('obrafacil:aceite', JSON.stringify({ codigo: 'x', versao, escolha }));
    const document = {
        documentElement: { lang: idioma },
        head: { appendChild: (s) => baixados.push(s.src) }, createElement: () => ({}), addEventListener: (t, f) => { ouvintes[t] = f; },
        get cookie() { return [...jarra].map(([k, v]) => `${k}=${v}`).join('; '); },
        set cookie(v) { if (/1970/.test(v)) jarra.delete(v.split('=')[0]); else jarra.set(...v.split(';')[0].split('=')); },
    };
    const window = { localStorage: local, location: { hostname: 'appobrafacil.expertbr.com' } };
    vm.runInNewContext(fs.readFileSync(new URL('../../public/tag-google.js', import.meta.url), 'utf8'), { window, document, Date, Object });
    return { window, document, baixados, clicar: (tipo) => ouvintes.click({ target: { closest: () => ({ getAttribute: () => tipo }) } }) };
}

test('sem escolha ou com recusa, nada do Google é baixado nem medido', () => {
    for (const escolha of [null, 'recusado']) {
        const p = pagina({ escolha });
        p.clicar('cadastro');
        assert.deepEqual(p.baixados, []);
        assert.equal(p.window.dataLayer, undefined);
    }
});

test('com o aceite a tag é baixada uma vez e conta os cliques', () => {
    const p = pagina();
    p.window.obrafacilMedicao.ligar();
    p.window.obrafacilMedicao.ligar();
    assert.equal(p.baixados.length, 1);
    p.clicar('assinar_mensal');
    assert.deepEqual([...p.window.dataLayer.at(-1)].slice(0, 2), ['event', 'assinar_pro']);
    assert.equal(pagina({ escolha: 'aceito' }).baixados.length, 1);
});

test('retirar o aceite apaga os cookies de medição e deixa os outros', () => {
    const p = pagina({ escolha: 'aceito', cookies: '_ga=1; _ga_LQGBJYEWS7=2; _gcl_au=3; outro=4' });
    assert.equal(p.window.obrafacilMedicao.desligar(), true);
    assert.equal(p.document.cookie, 'outro=4');
    // Cookie que sobrou de uma visita antiga sai já na abertura de quem não aceitou.
    assert.equal(pagina({ escolha: 'recusado', cookies: '_ga=1; outro=4' }).document.cookie, 'outro=4');
});

test('quem aceitou o texto errado nos 21 idiomas é perguntado de novo, e só ele', () => {
    for (const versao of [null, '2026-12-23']) {
        const p = pagina({ escolha: 'aceito', versao, idioma: 'fr-FR', cookies: '_ga=1; outro=4' });
        assert.deepEqual(p.baixados, []);
        assert.equal(p.window.localStorage.getItem('obrafacil:cookies'), null);
        assert.equal(p.document.cookie, 'outro=4');
        // Aceitou de novo, agora no texto certo: a medição liga e não se pergunta outra vez.
        p.window.obrafacilMedicao.ligar();
        assert.equal(p.baixados.length, 1);
    }
    assert.equal(pagina({ escolha: 'aceito', versao: VERSAO_DO_AVISO, idioma: 'fr-FR' }).baixados.length, 1);
    for (const idioma of ['pt-BR', 'pt-PT', 'en-US', 'es-MX']) assert.equal(pagina({ escolha: 'aceito', versao: '2026-12-23', idioma }).baixados.length, 1);
    const recusou = pagina({ escolha: 'recusado', versao: '2026-12-23', idioma: 'fr-FR' });
    assert.deepEqual(recusou.baixados, []);
    assert.equal(recusou.window.localStorage.getItem('obrafacil:cookies'), 'recusado');
});

test('a entrada do site não chama endereço do Google', () => {
    assert.doesNotMatch(fs.readFileSync(new URL('../../index.html', import.meta.url), 'utf8'), /googletagmanager|google-analytics|connect\.facebook/);
});
