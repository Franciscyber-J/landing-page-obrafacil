// Listas da página inicial (src/inicio.js): cada recurso tem os textos e uma tela que existe, e cada pergunta tem a
// pergunta e a resposta, no pt-BR (referência) e nos idiomas-base.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PAPEIS, PERGUNTAS, RECURSOS } from './inicio.js';
import { TELAS, TELAS_LARGAS, TELAS_NOVAS } from './telas.js';
import { IDIOMAS } from './i18n/idiomas.js';

const PASTA = new URL('./i18n/textos/', import.meta.url);
const ler = (codigo) => JSON.parse(fs.readFileSync(new URL(`${codigo}.json`, PASTA), 'utf8'));
const pegar = (objeto, chave) => chave.split('.').reduce((o, k) => o?.[k], objeto);
// Idiomas com o arquivo completo (os outros são variantes regionais, só com o que muda).
const BASES = IDIOMAS.filter((i) => !i.base).map((i) => i.codigo);

test('recursos: ids sem repetir, tela conhecida e textos no pt-BR e nos idiomas-base', () => {
    assert.equal(new Set(RECURSOS.map((r) => r.id)).size, RECURSOS.length);
    for (const codigo of BASES) {
        const textos = ler(codigo);
        for (const { id, tela, larga, alt, vinheta } of RECURSOS) {
            assert.ok(pegar(textos, `recursos.itens.${id}.titulo`), `${codigo}: recursos.itens.${id}.titulo`);
            assert.ok(pegar(textos, `recursos.itens.${id}.texto`), `${codigo}: recursos.itens.${id}.texto`);
            // Os recursos sem tela são só texto; os com tela têm a do celular, a do notebook, o texto e o desenho.
            if (!tela) continue;
            assert.ok(TELAS.includes(tela) || tela in TELAS_NOVAS, `${id}: tela ${tela} não existe`);
            assert.ok(TELAS_LARGAS.includes(larga), `${id}: tela larga ${larga} não existe`);
            assert.ok(pegar(textos, alt), `${codigo}: ${alt}`);
            for (const tema of ['claro', 'escuro']) {
                assert.ok(fs.existsSync(new URL(`../public/maquete/${vinheta}_${tema}.webp`, import.meta.url)), `${id}: public/maquete/${vinheta}_${tema}.webp`);
            }
        }
        for (const { noLugar } of Object.values(TELAS_NOVAS)) assert.ok(pegar(textos, noLugar.alt), `${codigo}: ${noLugar.alt}`);
    }
});

test('papéis: a tela de cada um existe no celular e no notebook, com os textos', () => {
    for (const { id, tela, larga } of PAPEIS) {
        assert.ok(TELAS.includes(tela), `${id}: tela ${tela} não existe`);
        assert.ok(TELAS_LARGAS.includes(larga), `${id}: tela larga ${larga} não existe`);
        for (const codigo of BASES) assert.ok(pegar(ler(codigo), `equipe.papeis.${id}`), `${codigo}: equipe.papeis.${id}`);
    }
});

test('perguntas: números sem repetir, cada uma com pergunta e resposta, e nenhuma esquecida fora da lista', () => {
    assert.equal(new Set(PERGUNTAS).size, PERGUNTAS.length);
    for (const codigo of BASES) {
        const faq = ler(codigo).faq;
        for (const n of PERGUNTAS) {
            assert.ok(faq[`q${n}`] && faq[`a${n}`], `${codigo}: faq.q${n}/a${n}`);
        }
        const noArquivo = Object.keys(faq).filter((k) => /^q\d+$/.test(k)).map((k) => Number(k.slice(1)));
        assert.deepEqual([...noArquivo].sort((a, b) => a - b), [...PERGUNTAS].sort((a, b) => a - b), `${codigo}: perguntas fora da lista`);
    }
});

// A variante regional (pt-PT, es-MX...) que repete uma lista (itens dos planos, pontos do cliente) repete a lista
// inteira: item novo na base que não entrar nela some só naquele país.
test('lista que a variante repete tem o mesmo número de itens da base', () => {
    const listas = (objeto, prefixo = '') => Object.entries(objeto).flatMap(([k, v]) => {
        if (Array.isArray(v)) return [[`${prefixo}${k}`, v]];
        return v && typeof v === 'object' ? listas(v, `${prefixo}${k}.`) : [];
    });
    for (const { codigo, base } of IDIOMAS.filter((i) => i.base)) {
        const daBase = ler(base);
        for (const [chave, lista] of listas(ler(codigo))) {
            assert.equal(lista.length, pegar(daBase, chave)?.length, `${codigo}: ${chave} com número de itens diferente de ${base}`);
        }
    }
});
