import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { RETRATO, compararRetratos, lerRetrato, redirecionamentos } from './retrato.mjs';
import { IDIOMAS, caminhoAjuda, caminhoInicio, caminhoModelos } from '../../src/i18n/idiomas.js';

const pagina = (mais) => ({
    idioma: 'pt-BR', titulo: 'T', descricao: 'D', canonico: ['x'], noindex: false, idiomas: 'a', nIdiomas: 30, dados: 'b', tipos: ['WebPage'],
    h1: true, letras: 1000, links: ['/pt-br/', '/pt-br/ajuda'], pdfs: 0, conversoes: { comecar: 2 }, ...mais,
});
const retrato = (paginas, mais) => ({ paginas, sitemap: Object.keys(paginas), htaccess: { 'pt-br': ['Redirect 301 /a /b'] }, robots: 'r', llms: ['https://x/1'], ...mais });

test('retrato igual: nenhuma diferença, e página nova não é erro', () => {
    const a = retrato({ '/pt-br/': pagina() });
    const { problemas, novas } = compararRetratos(a, retrato({ '/pt-br/': pagina({ letras: 950 }), '/pt-br/nova': pagina() }));
    assert.deepEqual(problemas, []);
    assert.deepEqual(novas, ['/pt-br/nova']);
});

test('retrato acusa endereço, título, idioma, dado, link, texto, regra, robots e llms perdidos', () => {
    const a = retrato({ '/pt-br/': pagina(), '/pt-br/some': pagina() });
    const b = retrato({ '/pt-br/': pagina({ titulo: 'Outro', idiomas: 'z', dados: 'z', canonico: ['y'], h1: false, letras: 500, links: ['/pt-br/'], conversoes: {} }) }, { htaccess: {}, robots: 'z', llms: [] });
    const { problemas } = compararRetratos(a, b);
    for (const t of ['sumiu', 'título', 'hreflang', 'dados estruturados', 'canônico', 'h1', 'encolheu', 'perdeu 1 link', 'medição', 'saiu do sitemap', '.htaccess', 'robots.txt', 'llms.txt']) {
        assert.ok(problemas.some((p) => p.includes(t)), t);
    }
});

test('mudança combinada não é erro, só no endereço e no campo dela', () => {
    const a = retrato({ '/pt-br/': pagina(), '/pt-br/ajuda': pagina() });
    const b = retrato({ '/pt-br/': pagina({ titulo: 'N' }), '/pt-br/ajuda': pagina({ titulo: 'N' }) });
    assert.equal(compararRetratos(a, b, { aceitos: { titulo: ['/pt-br/ajuda'] } }).problemas.length, 1);
});

test('regras do .htaccess sem comentário nem condição', () => {
    assert.deepEqual(redirecionamentos('# x\nRewriteCond %{A} b\n  RewriteRule ^a$ /b [R=301,L]\nErrorDocument 404 /404.html\n'), ['RewriteRule ^a$ /b [R=301,L]', 'ErrorDocument 404 /404.html']);
});

test('o retrato guardado tem as páginas de entrada dos 29 idiomas', { skip: !fs.existsSync(RETRATO) && 'sem retrato' }, () => {
    const r = lerRetrato(RETRATO);
    for (const { codigo } of IDIOMAS) for (const caminho of [caminhoInicio(codigo), caminhoAjuda(codigo), caminhoModelos(codigo)]) assert.ok(r.paginas[encodeURI(decodeURI(caminho))], `${codigo}: ${caminho}`);
});
