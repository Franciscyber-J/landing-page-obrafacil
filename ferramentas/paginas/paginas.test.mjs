// Conferência das páginas prontas: os erros que ela tem de pegar e, se o build já rodou, o dist/ inteiro.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, absoluto, arquivoDaPagina } from '../../src/seo/paginas.js';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import { arquivoDaCampanha, conferirCampanha, conferirDist, conferirIndiceDeSitemaps, conferirLinks, conferirLlms, conferirPagina, conferirRobots, conferirSitemap, conferirSitemaps, enderecoDoArquivo, enderecoDoLink, lerPagina } from './conferir.mjs';
import { conferirFontes, lerAjuda, lerAtendimento } from './fontes.mjs';
import { IDIOMAS } from '../../src/i18n/idiomas.js';
import { IDIOMAS_AJUDA } from '../../src/ajuda/idiomas.js';
import { ORIGEM, RAIZ } from './origem.mjs';

const URL_ARTIGO = `${SITE}/pt-br/ajuda/criar-rdo`;
const TEXTO = 'Texto do artigo, visível sem JavaScript. '.repeat(10);

function pagina({ lang = 'pt-BR', canonical = URL_ARTIGO, jsonld = '{"@context":"https://schema.org","@graph":[]}', titulo = 'Como criar um RDO · ObraFácil', corpo = `<main><h1>Criar RDO</h1><p>${TEXTO}</p></main>` } = {}) {
    return `<!doctype html><html lang="${lang}" dir="ltr"><head><title>${titulo}</title><meta name="description" content="Registre o dia." />
    <link rel="canonical" href="${canonical}" data-idiomas data-build />
    <link rel="alternate" hreflang="pt-BR" href="${URL_ARTIGO}" data-idiomas data-build />
    <link rel="alternate" hreflang="x-default" href="${SITE}/en-us/help/create-daily-report" data-idiomas data-build />
    <script type="application/ld+json" data-build>${jsonld}</script></head><body><div id="root" data-pronta>${corpo}</div></body></html>`;
}

test('página pronta certa passa', () => {
    assert.deepEqual(conferirPagina(pagina(), URL_ARTIGO), []);
});

test('pega canonical errado ou relativo, JSON-LD quebrado, título genérico e página sem texto', () => {
    assert.match(conferirPagina(pagina({ canonical: '/pt-br/ajuda/criar-rdo' }), URL_ARTIGO).join(), /canonical/);
    assert.match(conferirPagina(pagina({ canonical: `${SITE}/pt-br/ajuda/criar-rdo/` }), URL_ARTIGO).join(), /canonical/);
    assert.match(conferirPagina(pagina({ jsonld: '{"@context":' }), URL_ARTIGO).join(), /JSON-LD inválido/);
    assert.match(conferirPagina(pagina({ titulo: 'ObraFácil' }), URL_ARTIGO).join(), /título/);
    assert.match(conferirPagina(pagina({ corpo: '<main><h1>Oi</h1></main>' }), URL_ARTIGO).join(), /pouco texto/);
    assert.match(conferirPagina(pagina({ corpo: `<main><p>${TEXTO}</p></main>` }), URL_ARTIGO).join(), /sem <h1>/);
    assert.match(conferirPagina(pagina({ lang: 'fr' }), URL_ARTIGO).join(), /lang/);
});

test('página de campanha (/black): só em pt-BR, com noindex e o canonical sem idioma', () => {
    const url = `${SITE}/black`;
    const campanha = ({ lang = 'pt-BR', noindex = true } = {}) => `<!doctype html><html lang="${lang}" dir="ltr"><head><title>Black Friday prorrogada · ObraFácil</title><meta name="description" content="50% no 1º mês." />
    <link rel="canonical" href="${url}" data-idiomas data-build />
    <link rel="alternate" hreflang="${lang}" href="${url}" data-idiomas data-build />
    <link rel="alternate" hreflang="x-default" href="${url}" data-idiomas data-build />
    ${noindex ? '<meta name="robots" content="noindex, follow" data-build />' : ''}
    <script type="application/ld+json" data-build>{"@context":"https://schema.org","@graph":[]}</script></head><body><div id="root" data-pronta><main><h1>50%</h1><p>${TEXTO}</p></main></div></body></html>`;
    assert.equal(arquivoDaCampanha('black'), 'black/index.html');
    assert.deepEqual(conferirCampanha(campanha(), 'black'), []);
    assert.match(conferirCampanha(campanha({ noindex: false }), 'black').join(), /sem noindex/);
    assert.match(conferirCampanha(campanha({ lang: 'en-US' }), 'black').join(), /só de pt-BR/);
});

test('sitemap: pega endereço repetido, hreflang que não volta e & sem escape', () => {
    const url = (loc, alternativos) => `<url><loc>${loc}</loc>${alternativos.map(([h, href]) => `<xhtml:link rel="alternate" hreflang="${h}" href="${href}" />`).join('')}</url>`;
    const cabeca = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">';
    const a = `${SITE}/pt-br/`;
    const b = `${SITE}/en-us/`;
    const certo = `${cabeca}${url(a, [['pt-BR', a], ['en-US', b], ['x-default', `${SITE}/`]])}${url(b, [['pt-BR', a], ['en-US', b], ['x-default', `${SITE}/`]])}</urlset>`;
    assert.deepEqual(conferirSitemap(certo).problemas, []);
    const semVolta = `${cabeca}${url(a, [['pt-BR', a], ['en-US', b], ['x-default', `${SITE}/`]])}${url(b, [['en-US', b], ['x-default', `${SITE}/`]])}</urlset>`;
    assert.match(conferirSitemap(semVolta).problemas.join(), /não aponta de volta/);
    const repetido = `${cabeca}${url(a, [['pt-BR', a], ['x-default', a]])}${url(a, [['pt-BR', a], ['x-default', a]])}</urlset>`;
    assert.match(conferirSitemap(repetido).problemas.join(), /repetido/);
    assert.match(conferirSitemap(`${cabeca}${url(`${SITE}/a?b&c`, [])}</urlset>`).problemas.join(), /& sem escape/);
});

test('sitemaps no dist: índice, um arquivo por idioma e hreflang recíproco entre os arquivos', () => {
    const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'sitemaps-'));
    const url = (loc, alternativos) => `<url><loc>${loc}</loc>${alternativos.map(([h, href]) => `<xhtml:link rel="alternate" hreflang="${h}" href="${href}" />`).join('')}</url>`;
    const cabeca = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">';
    const a = `${SITE}/pt-br/`;
    const b = `${SITE}/en-us/`;
    const alt = [['pt-BR', a], ['en-US', b], ['x-default', `${SITE}/`]];
    const indice = (nomes) => `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${nomes.map((n) => `<sitemap><loc>${SITE}/${n}</loc></sitemap>`).join('')}</sitemapindex>`;
    const gravar = (nome, texto) => fs.writeFileSync(path.join(pasta, nome), texto);
    try {
        gravar('sitemap.xml', indice(['sitemap-pt-br.xml', 'sitemap-en-us.xml']));
        gravar('sitemap-pt-br.xml', `${cabeca}${url(a, alt)}</urlset>`);
        gravar('sitemap-en-us.xml', `${cabeca}${url(b, alt)}</urlset>`);
        const certo = conferirSitemaps(pasta);
        assert.deepEqual(certo.problemas, []);
        assert.equal(certo.entradas.length, 2);
        assert.equal(certo.sitemaps, 2);
        // hreflang que não volta, entre arquivos diferentes.
        gravar('sitemap-en-us.xml', `${cabeca}${url(b, [['en-US', b], ['x-default', `${SITE}/`]])}</urlset>`);
        assert.match(conferirSitemaps(pasta).problemas.join(), /não aponta de volta/);
        // Endereço no arquivo de outro idioma; arquivo fora do índice; índice apontando arquivo que não existe.
        gravar('sitemap-en-us.xml', `${cabeca}${url(b, alt)}${url(`${SITE}/pt-br/ajuda`, [['pt-BR', `${SITE}/pt-br/ajuda`], ['x-default', `${SITE}/pt-br/ajuda`]])}</urlset>`);
        assert.match(conferirSitemaps(pasta).problemas.join(), /sitemap-en-us\.xml: .*pt-br\/ajuda é de outro idioma/);
        gravar('sitemap-en-us.xml', `${cabeca}${url(b, alt)}</urlset>`);
        gravar('sitemap-fr-fr.xml', `${cabeca}</urlset>`);
        assert.match(conferirSitemaps(pasta).problemas.join(), /sitemap-fr-fr\.xml fora do sitemap\.xml/);
        fs.rmSync(path.join(pasta, 'sitemap-fr-fr.xml'));
        gravar('sitemap.xml', indice(['sitemap-pt-br.xml', 'sitemap-en-us.xml', 'sitemap-de-de.xml']));
        assert.match(conferirSitemaps(pasta).problemas.join(), /aponta sitemap-de-de\.xml, que não existe/);
        // sitemap.xml no formato antigo (os endereços nele) não vale mais.
        gravar('sitemap.xml', `${cabeca}${url(a, alt)}</urlset>`);
        assert.match(conferirIndiceDeSitemaps(fs.readFileSync(path.join(pasta, 'sitemap.xml'), 'utf8')).problemas.join(), /não é um índice/);
    } finally {
        fs.rmSync(pasta, { recursive: true });
    }
});

test('endereço na escrita do idioma: o arquivo da página pronta volta ao mesmo endereço do canonical', () => {
    // Exemplos só de teste (japonês, árabe, hindi, tailandês, coreano), nenhum artigo de verdade.
    for (const caminho of ['/pt-br/ajuda/写真を追加', '/en-us/help/إضافة-صورة', '/en-us/help/topic/दैनिक-रिपोर्ट', '/pt-br/ajuda/เพิ่มรูปภาพ', '/pt-br/ajuda/사진-추가', '/pt-br/ajuda/criar-rdo', '/pt-br/']) {
        const arquivo = arquivoDaPagina(caminho);
        assert.equal(enderecoDoArquivo(path.join(...arquivo.split('/'))), absoluto(caminho), caminho);
    }
});

test('links entre páginas: só os do próprio site, no formato do canonical (sem #seção e sem ?consulta)', () => {
    assert.equal(enderecoDoLink('/pt-br/ajuda/criar-rdo'), `${SITE}/pt-br/ajuda/criar-rdo`);
    assert.equal(enderecoDoLink('/pt-br/#precos'), `${SITE}/pt-br/`);
    assert.equal(enderecoDoLink('/en-us/help?busca=rdo'), `${SITE}/en-us/help`);
    assert.equal(enderecoDoLink('/ja-jp/ヘルプ/写真を追加'), absoluto('/ja-jp/ヘルプ/写真を追加'));
    assert.equal(enderecoDoLink('/ja-jp/%E3%83%98%E3%83%AB%E3%83%97'), absoluto('/ja-jp/ヘルプ'));
    for (const fora of ['https://wa.me/55', 'mailto:a@b.c', '#topo', '/download/ObraFacil.exe', '/assets/x.js', '/']) assert.equal(enderecoDoLink(fora), null, fora);
    const p = lerPagina(pagina({ corpo: `<main><h1>Criar RDO</h1><p>${TEXTO}</p><a class="x" href="/pt-br/ajuda/pdf-do-rdo">a</a><a href="/pt-br/ajuda/pdf-do-rdo#passo-2">b</a><a href="https://obrafacilapp.expertbr.com">app</a><a href="/pt-br/ajuda/assunto/rdo?x=1&amp;y=2">c</a></main>` }));
    assert.deepEqual(p.links, [`${SITE}/pt-br/ajuda/pdf-do-rdo`, `${SITE}/pt-br/ajuda/assunto/rdo`]);
});

test('links entre páginas: pega o link para endereço sem página pronta (artigo pelo id em outro idioma)', () => {
    const fr = `${SITE}/fr-fr/profil`;
    const artigo = `${SITE}/fr-fr/aide/gerer-resilier-abonnement`;
    const certo = new Map([[fr, { links: [artigo] }], [artigo, { links: [fr, `${SITE}/fr-fr/`] }], [`${SITE}/fr-fr/`, { links: [] }]]);
    assert.deepEqual(conferirLinks(certo), []);
    const peloId = new Map([[fr, { links: [`${SITE}/fr-fr/aide/cancelar-assinatura`] }], [artigo, { links: [] }]]);
    assert.match(conferirLinks(peloId).join(), /fr-fr\/profil: link para .*\/fr-fr\/aide\/cancelar-assinatura, que não tem página pronta/);
});

test('robots.txt e llms.txt: pega o que falta', () => {
    assert.match(conferirRobots('User-agent: *\nDisallow: /\n').join(), /sitemap absoluto.*GPTBot|GPTBot/s);
    assert.match(conferirLlms('# Outro\n').join(), /ObraFácil/);
});

test('fontes: sem a Central ou os Termos o build para; com --sem-firestore só avisa', () => {
    const textos = Object.fromEntries(IDIOMAS.map((i) => [i.codigo, { atual: {} }]));
    const legal = { termos: textos, privacidade: textos };
    const ajuda = {
        indices: Object.fromEntries(IDIOMAS_AJUDA.map((i) => [i, {}])),
        artigos: Object.fromEntries(IDIOMAS_AJUDA.map((i) => [i, new Map([['a', {}]])])),
    };
    assert.deepEqual(conferirFontes({ ajuda, legal }), { erros: [], avisos: [] });
    // Idioma da Central sem nada publicado (o site gerado antes do publicador gravar os idiomas novos): para.
    const semFrances = { indices: { ...ajuda.indices }, artigos: { ...ajuda.artigos, 'he-IL': new Map() } };
    delete semFrances.indices['fr-FR'];
    const faltando = conferirFontes({ ajuda: semFrances, legal });
    assert.equal(faltando.erros.length, 1);
    assert.match(faltando.erros[0], /sem 2 idioma\(s\) publicado\(s\) \(fr-FR, he-IL\)/);
    assert.equal(conferirFontes({ ajuda: semFrances, legal, semFirestore: true }).erros.length, 0);
    assert.equal(conferirFontes({ ajuda: null, erroAjuda: new Error('fetch failed'), legal }).erros.length, 1);
    assert.equal(conferirFontes({ ajuda: { indices: {}, artigos: {} }, legal }).erros.length, 1);
    assert.equal(conferirFontes({ ajuda: { indices: { 'pt-BR': {} }, artigos: { 'pt-BR': new Map() } }, legal }).erros.length, 1);
    assert.equal(conferirFontes({ ajuda, legal: {}, erroLegal: new Error('fetch failed') }).erros.length, 1);
    assert.equal(conferirFontes({ ajuda, legal: { termos: textos, privacidade: {} } }).erros.length, 1);
    const sem = conferirFontes({ ajuda: null, erroAjuda: new Error('x'), legal: {}, erroLegal: new Error('x'), semFirestore: true });
    assert.equal(sem.erros.length, 0);
    assert.equal(sem.avisos.length, 2);
    const umIdioma = conferirFontes({ ajuda, legal: { termos: { 'pt-BR': {} }, privacidade: textos } });
    assert.equal(umIdioma.erros.length, 0);
    assert.match(umIdioma.avisos.join(), /termos: sem texto em pt-PT/);
});

// ---------- Central no formato novo (um documento por idioma): só o idioma de cada página ----------

function cabecalho(idioma, hash = 'h1') {
    return { formato: 2, idioma, hash, versao: 1, total: 1 };
}
function indiceDe(idioma, hash = 'h1') {
    return { formato: 2, idioma, hash, versao: 1, total: 1, modulos: [{ id: 'diario', nome: 'Diário', nomes: {}, total: 1 }], artigos: [{ id: 'criar-rdo', slug: `rdo-${idioma}`, modulo: 'diario', hash: 'a1' }] };
}
function artigoDe(idioma, id = 'criar-rdo') {
    return {
        formato: 2, id, idioma, modulo: 'diario', publico: ['gestor'], pre_requisitos: [], relacionados: [],
        conteudo: { slug: `rdo-${idioma}`, titulo: `Criar RDO (${idioma})`, resumo: 'r', tags: [], passos: [{ titulo: 'p', texto: 't' }] },
        slugs: { 'pt-BR': 'rdo-pt-BR', 'en-US': 'rdo-en-US' }, busca: 'p t', hash: 'a1', hash_documento: 'x',
    };
}

test('fontes: Central da pasta local (saída do publicador com --saida), no formato novo', async () => {
    const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'ajuda-por-idioma-'));
    const gravar = (caminho, dados) => {
        const arq = path.join(pasta, ...`${caminho}.json`.split('/'));
        fs.mkdirSync(path.dirname(arq), { recursive: true });
        fs.writeFileSync(arq, JSON.stringify(dados));
    };
    try {
        for (const idioma of ['pt-BR', 'en-US']) {
            gravar(`ajuda_idiomas/${idioma}`, cabecalho(idioma));
            gravar(`ajuda_idiomas/${idioma}/partes/indice`, indiceDe(idioma));
            gravar(`ajuda_idiomas/${idioma}/artigos/criar-rdo`, artigoDe(idioma));
        }
        // Sobra do formato antigo na mesma pasta: o site não lê mais.
        gravar('ajuda_indices/es-ES', indiceDe('es-ES'));
        const ajuda = await lerAjuda({ local: pasta });
        assert.deepEqual(Object.keys(ajuda.indices).sort(), ['en-US', 'pt-BR']);
        const doc = ajuda.artigos['pt-BR'].get('criar-rdo');
        assert.equal(doc.conteudo['pt-BR'].titulo, 'Criar RDO (pt-BR)');
        assert.deepEqual(doc.conteudo['en-US'], { slug: 'rdo-en-US' }, 'só o endereço nos outros idiomas (hreflang)');
        assert.equal(ajuda.artigos['en-US'].get('criar-rdo').conteudo['en-US'].titulo, 'Criar RDO (en-US)');
        assert.ok(ajuda.atualizados['pt-BR'].get('criar-rdo'));
        assert.deepEqual(conferirFontes({ ajuda, legal: { termos: {}, privacidade: {} }, semFirestore: true }).erros, []);
    } finally {
        fs.rmSync(pasta, { recursive: true });
    }
});

test('fontes: Central do Firestore pela API REST, com páginas de artigos, só nos idiomas publicados', async () => {
    const valor = (v) => (v === null ? { nullValue: null } : Array.isArray(v) ? { arrayValue: { values: v.map(valor) } }
        : typeof v === 'object' ? { mapValue: { fields: campos(v) } } : typeof v === 'number' ? { integerValue: String(v) }
            : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: v });
    const campos = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, valor(v)]));
    const pedidos = [];
    const original = globalThis.fetch;
    globalThis.fetch = async (url) => {
        const [caminho, busca = ''] = String(url).split('/documents/')[1].split('?');
        pedidos.push(caminho + (busca ? `?${busca}` : ''));
        const resposta = (corpo) => ({ ok: true, status: 200, json: async () => corpo });
        if (caminho === 'ajuda_idiomas/pt-BR') return resposta({ fields: campos(cabecalho('pt-BR')) });
        if (caminho === 'ajuda_idiomas/pt-BR/partes/indice') return resposta({ fields: campos(indiceDe('pt-BR')), updateTime: '2026-10-26T10:00:00Z' });
        if (caminho === 'ajuda_idiomas/pt-BR/artigos') {
            return busca.includes('pageToken')
                ? resposta({ documents: [{ fields: campos(artigoDe('pt-BR', 'editar-rdo')), updateTime: '2026-10-25T10:00:00Z' }] })
                : resposta({ documents: [{ fields: campos(artigoDe('pt-BR')), updateTime: '2026-10-26T09:00:00Z' }], nextPageToken: 'p2' });
        }
        return { ok: false, status: 404, json: async () => ({}) };
    };
    try {
        const ajuda = await lerAjuda();
        assert.deepEqual(Object.keys(ajuda.indices), ['pt-BR']);
        assert.deepEqual([...ajuda.artigos['pt-BR'].keys()].sort(), ['criar-rdo', 'editar-rdo']);
        assert.equal(ajuda.atualizados['pt-BR'].get('criar-rdo'), '2026-10-26T09:00:00Z');
        assert.equal(ajuda.indicesAtualizados['pt-BR'], '2026-10-26T10:00:00Z');
        assert.ok(pedidos.every((p) => p.startsWith('ajuda_idiomas/')), 'nada do formato antigo');
        assert.ok(!pedidos.some((p) => p.startsWith('ajuda_idiomas/en-US/')), 'idioma sem cabeçalho: nem o índice nem os artigos');
    } finally {
        globalThis.fetch = original;
    }
});

// Índice em partes (ajuda-indice-em-partes, gestao_obras, 19/11/2026): o cabeçalho lista as partes; o build lê as
// partes (e não o índice inteiro) e o índice fica igual ao de antes.
function emPartes(idioma, hash = '0123456789abcdef0123') {
    const inteiro = indiceDe(idioma, hash);
    const nomes = [`indice-${hash.slice(0, 16)}-1`, `indice-${hash.slice(0, 16)}-2`];
    const outro = { id: 'editar-rdo', slug: `editar-${idioma}`, modulo: 'diario', hash: 'a2' };
    return {
        cabecalho: { ...cabecalho(idioma, hash), total: 2, partes_do_indice: nomes },
        partes: {
            [nomes[0]]: { formato: 2, idioma, hash_indice: hash, parte: 1, partes: 2, total: 2, modulos: inteiro.modulos, artigos: inteiro.artigos },
            [nomes[1]]: { formato: 2, idioma, hash_indice: hash, parte: 2, partes: 2, artigos: [outro] },
        },
        esperado: { ...inteiro, total: 2, artigos: [...inteiro.artigos, outro] },
    };
}

test('fontes: índice em partes na pasta local, sem o índice inteiro (idioma em que ele não cabe mais)', async () => {
    const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'ajuda-em-partes-'));
    const gravar = (caminho, dados) => {
        const arq = path.join(pasta, ...`${caminho}.json`.split('/'));
        fs.mkdirSync(path.dirname(arq), { recursive: true });
        fs.writeFileSync(arq, JSON.stringify(dados));
    };
    try {
        const th = emPartes('th-TH');
        gravar('ajuda_idiomas/th-TH', th.cabecalho);
        for (const [nome, dados] of Object.entries(th.partes)) gravar(`ajuda_idiomas/th-TH/partes/${nome}`, dados);
        gravar('ajuda_idiomas/th-TH/artigos/criar-rdo', artigoDe('th-TH'));
        const ajuda = await lerAjuda({ local: pasta });
        assert.deepEqual(ajuda.indices['th-TH'], th.esperado);
        assert.ok(ajuda.indicesAtualizados['th-TH']);
    } finally {
        fs.rmSync(pasta, { recursive: true });
    }
});

test('fontes: índice em partes pelo Firestore: lê as partes, não o índice inteiro; a data é a da parte mais nova', async () => {
    const valor = (v) => (v === null ? { nullValue: null } : Array.isArray(v) ? { arrayValue: { values: v.map(valor) } }
        : typeof v === 'object' ? { mapValue: { fields: campos(v) } } : typeof v === 'number' ? { integerValue: String(v) }
            : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: v });
    const campos = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, valor(v)]));
    const pt = emPartes('pt-BR');
    const [p1, p2] = Object.keys(pt.partes);
    const pedidos = [];
    const original = globalThis.fetch;
    globalThis.fetch = async (url) => {
        const [caminho, busca = ''] = String(url).split('/documents/')[1].split('?');
        pedidos.push(caminho + (busca ? `?${busca}` : ''));
        const resposta = (corpo) => ({ ok: true, status: 200, json: async () => corpo });
        if (caminho === 'ajuda_idiomas/pt-BR') return resposta({ fields: campos(pt.cabecalho) });
        if (caminho === `ajuda_idiomas/pt-BR/partes/${p1}`) return resposta({ fields: campos(pt.partes[p1]), updateTime: '2026-11-19T10:00:00.1Z' });
        if (caminho === `ajuda_idiomas/pt-BR/partes/${p2}`) return resposta({ fields: campos(pt.partes[p2]), updateTime: '2026-11-19T10:00:00.2Z' });
        if (caminho === 'ajuda_idiomas/pt-BR/partes/indice') return resposta({ fields: campos(indiceDe('pt-BR', 'velho')), updateTime: '2026-10-01T10:00:00Z' });
        if (caminho === 'ajuda_idiomas/pt-BR/artigos') return resposta({ documents: [{ fields: campos(artigoDe('pt-BR')), updateTime: '2026-11-19T09:00:00Z' }] });
        return { ok: false, status: 404, json: async () => ({}) };
    };
    try {
        const ajuda = await lerAjuda();
        assert.deepEqual(ajuda.indices['pt-BR'], pt.esperado);
        assert.equal(ajuda.indicesAtualizados['pt-BR'], '2026-11-19T10:00:00.2Z');
        assert.equal(pedidos.includes('ajuda_idiomas/pt-BR/partes/indice'), false, 'o índice inteiro não é lido');
    } finally {
        globalThis.fetch = original;
    }
});

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist');
const temDist = fs.existsSync(path.join(DIST, 'sitemap.xml'));
const SSR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist-ssr', 'entrada.js');
// Só com o dist-ssr deste commit (motivoParaPular, abaixo): o de um build antigo pode pedir pacotes que o site não usa mais.
test('gerador sai com erro (sem gravar nada) quando a Central não é lida', { skip: fs.existsSync(SSR) ? motivoParaPular() : 'sem dist-ssr (rode npm run build)' }, () => {
    const vazia = fs.mkdtempSync(path.join(os.tmpdir(), 'ajuda-vazia-'));
    const sitemap = path.join(path.dirname(SSR), '..', 'dist', 'sitemap.xml');
    const antes = fs.existsSync(sitemap) ? fs.statSync(sitemap).mtimeMs : null;
    const r = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), 'gerar.mjs'), '--ajuda-local', vazia], { encoding: 'utf8' });
    fs.rmSync(vazia, { recursive: true });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stderr, /Central de Ajuda não lida/);
    assert.equal(fs.existsSync(sitemap) ? fs.statSync(sitemap).mtimeMs : null, antes, 'nada foi gravado');
});

// Depois do "npm run build" (ou do gerador com as pastas locais), confere o dist/ inteiro.
// O dist/ de um build antigo não é conferido com as regras de hoje (o "npm test" roda antes do "npm run build" no
// passo a passo da publicação): só o dist/ gerado neste commit. O "npm run build" confere o dele de qualquer jeito.
function motivoParaPular() {
    if (!temDist) return 'dist/ sem páginas prontas (rode npm run build)';
    let origem = null;
    try {
        origem = JSON.parse(fs.readFileSync(ORIGEM, 'utf8'));
    } catch {
        return 'dist/ sem o registro do build (rode npm run build)';
    }
    const atual = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: RAIZ, encoding: 'utf8' });
    const commit = atual.status === 0 ? atual.stdout.trim() : null;
    if (commit && origem.commit && origem.commit !== commit) return `dist/ é do commit ${origem.commit.slice(0, 7)} e a pasta está no ${commit.slice(0, 7)} (rode npm run build)`;
    return false;
}
test('dist/ gerado: todas as páginas prontas, sitemap, robots.txt e llms.txt sem problema', { skip: motivoParaPular() }, () => {
    const { problemas, paginas } = conferirDist(DIST);
    assert.deepEqual(problemas.slice(0, 20), []);
    assert.ok(paginas >= 8 * 4, `${paginas} páginas`);
});

test('atendimento: só o número e os grupos vão para a página; sem número válido, nada é gravado', async () => {
    const respostas = (suporte, paises) => async (url) => {
        const dados = url.endsWith('/suporte_publico') ? suporte : paises;
        if (!dados) throw new Error('HTTP 404 ao ler');
        return { fields: dados };
    };
    const texto = (v) => ({ stringValue: v });
    const lista = (v) => ({ arrayValue: { values: v.map(texto) } });
    assert.deepEqual(
        await lerAtendimento({ ler: respostas({ whatsapp: texto('5511999999999'), outro: texto('x') }, { so_chat: lista(['JP']), padrao: texto('os_dois'), quem: texto('y') }) }),
        { whatsapp: '5511999999999', paises: { so_chat: ['JP'], padrao: 'os_dois' } },
    );
    assert.deepEqual(await lerAtendimento({ ler: respostas({ whatsapp: texto('5511999999999') }, null) }), { whatsapp: '5511999999999', paises: null });
    assert.equal(await lerAtendimento({ ler: respostas({ whatsapp: texto('abc') }, null) }), null);
    assert.equal(await lerAtendimento({ ler: respostas(null, null) }), null);
    await assert.rejects(lerAtendimento({ ler: async () => { throw new Error('HTTP 500'); } }), /500/);
});
