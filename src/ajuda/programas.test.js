// Artigos dos programas no site (src/ajuda/programas.js): sempre visíveis, com o aviso de que o programa abre em
// períodos. Rodar: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ehArtigoDePrograma, programasDoArtigo } from './programas.js';

test('reconhece os dois programas pelo requer do índice', () => {
    assert.deepEqual(programasDoArtigo({ requer: ['programa_gratis_ligado'] }), ['gratis']);
    assert.deepEqual(programasDoArtigo({ requer: ['programa_assinante_ligado', 'eh_pro'] }), ['assinante']);
});

test('artigo comum não é de programa (sem requer, requer vazio ou outras checagens)', () => {
    assert.equal(ehArtigoDePrograma({}), false);
    assert.equal(ehArtigoDePrograma({ requer: [] }), false);
    assert.equal(ehArtigoDePrograma({ requer: ['tem_obra', 'eh_do_brasil'] }), false);
    assert.equal(ehArtigoDePrograma(null, undefined), false);
});

test('basta um dos itens (índice ou artigo inteiro) citar o programa', () => {
    assert.equal(ehArtigoDePrograma({ requer: [] }, { requer: ['programa_assinante_ligado'] }), true);
});
