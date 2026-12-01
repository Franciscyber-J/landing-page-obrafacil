// Artigos dos programas do app (central-programas-ligados, 01/12/2026): só aparecem com o programa ligado. O site não
// tem leitura pública do estado dos programas e trata todos como desligados (src/ajuda/programas.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    CHECAGENS_DE_PROGRAMA, PROGRAMAS_LIGADOS_NO_SITE, ajudaDoSite, indiceDoSite, programasDoArtigo, visivelNoSite,
} from './programas.js';

const indice = {
    formato: 2,
    idioma: 'pt-BR',
    hash: 'abc',
    total: 4,
    modulos: [
        { id: 'conta-plano', total: 3 },
        { id: 'diario-de-obra', total: 1 },
        { id: 'so-programas', total: 1 },
    ],
    artigos: [
        { id: 'gratis-x-pro', modulo: 'conta-plano', slug: 'gratis-x-pro' },
        { id: 'programa-primeiros-passos', modulo: 'conta-plano', slug: 'programa-primeiros-passos', requer: ['programa_gratis_ligado'] },
        { id: 'programa-desafio-do-assinante', modulo: 'conta-plano', slug: 'desafio-do-assinante', requer: ['programa_assinante_ligado'] },
        { id: 'criar-rdo', modulo: 'diario-de-obra', slug: 'criar-rdo' },
    ],
};

test('as checagens dos programas são as do publicador e do app', () => {
    assert.deepEqual({ ...CHECAGENS_DE_PROGRAMA }, { programa_gratis_ligado: 'gratis', programa_assinante_ligado: 'assinante' });
    assert.deepEqual(programasDoArtigo(indice.artigos[1]), ['gratis']);
    assert.deepEqual(programasDoArtigo({ requer: ['eh_do_brasil'] }), []);
    assert.deepEqual(programasDoArtigo({}), []);
});

test('sem leitura pública do estado, o site trata todo programa como desligado', () => {
    assert.deepEqual([...PROGRAMAS_LIGADOS_NO_SITE], []);
    assert.equal(visivelNoSite(indice.artigos[1]), false);
    assert.equal(visivelNoSite(indice.artigos[0]), true);
    assert.equal(visivelNoSite({ id: 'x', requer: ['eh_do_brasil'] }), true, 'o só do Brasil já existe só no índice do pt-BR');
});

test('índice do site: sem os artigos dos programas desligados, com o total dos assuntos refeito', () => {
    const site = indiceDoSite(indice);
    assert.deepEqual(site.artigos.map((a) => a.id), ['gratis-x-pro', 'criar-rdo']);
    assert.equal(site.total, 2);
    assert.deepEqual(site.modulos, [{ id: 'conta-plano', total: 1 }, { id: 'diario-de-obra', total: 1 }]);
    assert.equal(site.hash, 'abc', 'o hash do índice publicado continua (a conferência do cabeçalho não muda)');
    assert.equal(indice.artigos.length, 4, 'o índice lido não muda');
    // Programa ligado (quando houver a cópia pública do estado): o artigo dele volta.
    assert.deepEqual(indiceDoSite(indice, ['gratis']).artigos.map((a) => a.id), ['gratis-x-pro', 'programa-primeiros-passos', 'criar-rdo']);
    assert.equal(indiceDoSite(indice, ['gratis', 'assinante']), indice, 'nada a esconder: o mesmo objeto');
    assert.equal(indiceDoSite(null), null);
});

test('build: o artigo de programa desligado não ganha página, nem sitemap, nem llms.txt, nem índice do build', () => {
    const ajuda = {
        indices: { 'pt-BR': indice },
        indicesAtualizados: { 'pt-BR': '2026-12-01T00:00:00Z' },
        artigos: { 'pt-BR': new Map(indice.artigos.map((a) => [a.id, { id: a.id }])) },
        atualizados: { 'pt-BR': new Map(indice.artigos.map((a) => [a.id, '2026-12-01T00:00:00Z'])) },
    };
    const site = ajudaDoSite(ajuda);
    assert.deepEqual([...site.artigos['pt-BR'].keys()], ['gratis-x-pro', 'criar-rdo']);
    assert.deepEqual([...site.atualizados['pt-BR'].keys()], ['gratis-x-pro', 'criar-rdo']);
    assert.deepEqual(site.indices['pt-BR'].artigos.map((a) => a.id), ['gratis-x-pro', 'criar-rdo']);
    assert.equal(site.indicesAtualizados['pt-BR'], '2026-12-01T00:00:00Z');
    assert.equal(ajuda.artigos['pt-BR'].size, 4, 'o que foi lido não muda');
});
