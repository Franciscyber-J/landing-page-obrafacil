// .htaccess de cada pasta de idioma (ferramentas/paginas/servidor.mjs): 404 com a página do idioma, 301 dos endereços
// antigos da Central (o id) para o endereço do idioma e 410 do artigo que não existe no idioma.
import test from 'node:test';
import assert from 'node:assert/strict';
import { IDIOMAS, caminhoArtigo, caminhoAssunto } from '../../src/i18n/idiomas.js';
import { criarRotas } from '../../src/ajuda/enderecos.js';
import { ARTIGOS_RETIRADOS, caminhosDoArtigoRetirado } from '../../src/ajuda/antigos.js';
import { htaccessDoIdioma, lerHtaccessDoIdioma, regrasDaCentral } from './servidor.mjs';

const MODULO = { id: 'diario-de-obra', nome: 'Diário de obra', nomes: { 'fr-FR': 'Journal de chantier', 'ar-SA': 'التقرير اليومي', 'pt-BR': 'Diário de obra' } };

function indice(idioma, artigos) {
    return { idioma, modulos: [MODULO], artigos: artigos.map(([id, slug]) => ({ id, slug, modulo: MODULO.id })) };
}

// As páginas prontas que o build gravaria para estes artigos (o caminho de cada uma, sem %XX).
function paginasDe(codigo, ind) {
    const rotas = criarRotas(codigo);
    return new Set([rotas.inicio, rotas.assunto(MODULO), ...ind.artigos.map((a) => rotas.artigo(a.slug))]);
}

test('artigo pelo id → 301 para o endereço do idioma; id igual ao endereço não precisa de regra', () => {
    const ind = indice('fr-FR', [['abrir-chamado', 'ouvrir-un-ticket'], ['backup', 'backup']]);
    const r = regrasDaCentral({ codigo: 'fr-FR', indice: ind, ids: new Set(['abrir-chamado', 'backup']), caminhos: paginasDe('fr-FR', ind) });
    assert.deepEqual(r.problemas, []);
    assert.deepEqual(r.redirecionar, [
        ['/fr-fr/aide/abrir-chamado', '/fr-fr/aide/ouvrir-un-ticket'],
        ['/fr-fr/aide/sujet/diario-de-obra', '/fr-fr/aide/sujet/journal-de-chantier'],
    ]);
    assert.deepEqual(r.removidos, []);
});

test('artigo que existe em outro idioma e não neste: 410 pelo id', () => {
    const ind = indice('fr-FR', [['abrir-chamado', 'ouvrir-un-ticket']]);
    const r = regrasDaCentral({ codigo: 'fr-FR', indice: ind, ids: new Set(['abrir-chamado', 'estimativa-cub']), caminhos: paginasDe('fr-FR', ind) });
    assert.deepEqual(r.removidos, ['/fr-fr/aide/estimativa-cub']);
});

test('o que o .htaccess da raiz já atende (src/ajuda/antigos.js) não se repete', () => {
    const retirado = ARTIGOS_RETIRADOS.find((a) => a.idioma === 'en-US');
    const ind = indice('en-US', [['criar-rdo', 'create-daily-report']]);
    const r = regrasDaCentral({ codigo: 'en-US', indice: ind, ids: new Set(['criar-rdo', retirado.id]), caminhos: paginasDe('en-US', ind) });
    const raiz = new Set(caminhosDoArtigoRetirado(retirado));
    assert.ok(!r.removidos.some((c) => raiz.has(c)), JSON.stringify(r.removidos));
    assert.ok(!r.redirecionar.some(([c]) => raiz.has(c)));
});

test('endereço na escrita do idioma: o antigo em UTF-8 (como o servidor compara) e o destino com %XX', () => {
    const ind = indice('ar-SA', [['abrir-chamado', 'فتح-طلب-دعم']]);
    const r = regrasDaCentral({ codigo: 'ar-SA', indice: ind, ids: new Set(['abrir-chamado']), caminhos: paginasDe('ar-SA', ind) });
    const antigo = caminhoArtigo('ar-SA', 'abrir-chamado');
    const texto = htaccessDoIdioma('ar-SA', r);
    assert.ok(texto.includes(`Redirect 301 ${antigo} ${encodeURI(caminhoArtigo('ar-SA', 'فتح-طلب-دعم'))}\n`), texto);
    assert.match(texto, /^Redirect 301 \S+ [\x21-\x7e]+$/m);
    const lido = lerHtaccessDoIdioma(texto);
    assert.equal(lido.redirecionar.get(antigo), caminhoArtigo('ar-SA', 'فتح-طلب-دعم'));
    assert.equal(lido.redirecionar.get(caminhoAssunto('ar-SA', 'diario-de-obra')), caminhoAssunto('ar-SA', 'التقرير-اليومي'));
});

test('nada de 301 para endereço sem página, nem regra que tire página do ar', () => {
    const ind = indice('fr-FR', [['abrir-chamado', 'ouvrir-un-ticket'], ['assunto-x', 'sujet']]);
    // Sem a página do artigo: o 301 não é gravado e o build para.
    const semPagina = regrasDaCentral({ codigo: 'fr-FR', indice: ind, ids: new Set(), caminhos: new Set(['/fr-fr/aide']) });
    assert.ok(semPagina.problemas.some((p) => p.includes('/fr-fr/aide/ouvrir-un-ticket')), JSON.stringify(semPagina.problemas));
    assert.ok(!semPagina.redirecionar.some(([, novo]) => novo === '/fr-fr/aide/ouvrir-un-ticket'));
    // O id de um artigo é o endereço de outra página: fica a página.
    const caminhos = paginasDe('fr-FR', ind);
    caminhos.add('/fr-fr/aide/abrir-chamado');
    const ocupado = regrasDaCentral({ codigo: 'fr-FR', indice: ind, ids: new Set(), caminhos });
    assert.ok(!ocupado.redirecionar.some(([antigo]) => antigo === '/fr-fr/aide/abrir-chamado'));
    // O "Redirect" vale para o que vem depois: o id que é a pasta dos assuntos (/fr-fr/aide/sujet/...) não entra.
    const comPasta = indice('fr-FR', [['sujet', 'ouvrir-un-ticket']]);
    const pasta = regrasDaCentral({ codigo: 'fr-FR', indice: comPasta, ids: new Set(), caminhos: paginasDe('fr-FR', comPasta) });
    assert.ok(!pasta.redirecionar.some(([antigo]) => antigo === '/fr-fr/aide/sujet'));
    assert.ok(pasta.problemas.some((p) => p.includes('/fr-fr/aide/sujet')), JSON.stringify(pasta.problemas));
});

test('o .htaccess de cada idioma: 404 com a página do idioma, só mod_alias (as regras da raiz continuam valendo)', () => {
    for (const { codigo } of IDIOMAS) {
        const texto = htaccessDoIdioma(codigo);
        const lido = lerHtaccessDoIdioma(texto);
        assert.equal(lido.erro404, `/404/${codigo.toLowerCase()}.html`);
        assert.deepEqual(lido.desconhecidas, []);
        // Uma regra do mod_rewrite aqui faria o servidor ignorar as da raiz nesta pasta.
        assert.doesNotMatch(texto, /Rewrite/);
    }
    const ind = indice('fr-FR', [['abrir-chamado', 'ouvrir-un-ticket']]);
    const r = regrasDaCentral({ codigo: 'fr-FR', indice: ind, ids: new Set(['abrir-chamado', 'estimativa-cub']), caminhos: paginasDe('fr-FR', ind) });
    const lido = lerHtaccessDoIdioma(htaccessDoIdioma('fr-FR', r));
    assert.deepEqual([...lido.redirecionar], r.redirecionar);
    assert.deepEqual([...lido.removidos], r.removidos);
    assert.deepEqual(lido.desconhecidas, []);
});

test('sem a Central (build de teste sem o Firestore): só o 404', () => {
    const r = regrasDaCentral({ codigo: 'pt-BR', indice: null, ids: new Set(), caminhos: new Set() });
    assert.deepEqual(r, { redirecionar: [], removidos: [], problemas: [] });
    assert.doesNotMatch(htaccessDoIdioma('pt-BR', r), /Redirect/);
});

test('endereço que não pode ir numa linha do .htaccess para a geração', () => {
    assert.throws(() => htaccessDoIdioma('pt-BR', { redirecionar: [['/pt-br/ajuda/a b', '/pt-br/ajuda/c']], removidos: [] }), /não pode ir no \.htaccess/);
    assert.throws(() => htaccessDoIdioma('pt-BR', { redirecionar: [], removidos: ['/pt-br/ajuda/"x'] }), /não pode ir no \.htaccess/);
});

test('conferência do build: acusa 301 para endereço sem página, regra num endereço que é página e 404 errado', async () => {
    const { conferirHtaccessDoIdioma } = await import('./conferir.mjs');
    const { SITE } = await import('../../src/seo/paginas.js');
    const paginas = new Map([[`${SITE}/fr-fr/aide/ouvrir-un-ticket`, {}], [`${SITE}/fr-fr/aide/backup`, {}]]);
    const existe = () => true;
    const certo = htaccessDoIdioma('fr-FR', { redirecionar: [['/fr-fr/aide/abrir-chamado', '/fr-fr/aide/ouvrir-un-ticket']], removidos: ['/fr-fr/aide/estimativa-cub'] });
    assert.deepEqual(conferirHtaccessDoIdioma(certo, 'fr-FR', paginas, existe), []);
    const errado = htaccessDoIdioma('fr-FR', {
        redirecionar: [['/fr-fr/aide/backup', '/fr-fr/aide/ouvrir-un-ticket'], ['/fr-fr/aide/x', '/fr-fr/aide/sem-pagina']],
        removidos: ['/fr-fr/aide/backup'],
    });
    const problemas = conferirHtaccessDoIdioma(errado, 'fr-FR', paginas, existe);
    assert.equal(problemas.length, 3, JSON.stringify(problemas));
    assert.ok(conferirHtaccessDoIdioma(htaccessDoIdioma('pt-BR'), 'fr-FR', paginas, existe).some((p) => p.startsWith('ErrorDocument 404')));
});
