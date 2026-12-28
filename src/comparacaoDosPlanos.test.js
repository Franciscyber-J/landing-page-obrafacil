// A comparação dos planos: linhas que só existem porque algum plano difere, textos com os números do app em todos os
// idiomas e o ajudante. Os limites do app: gestao_obras, lib/utils/plano.dart (docs/COMPARACAO_PLANOS.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { IDIOMAS, cadeia } from './i18n/idiomas.js';
import {
    ESPACO_MB, LINHAS, PERGUNTAS_DO_AJUDANTE, PLANOS, RESPOSTAS_INICIAIS, iguais, parDoPlano, planoIndicado, trocarLado,
} from './comparacaoDosPlanos.js';

const PASTA = fileURLToPath(new URL('./i18n/textos/', import.meta.url));
const ler = (codigo) => JSON.parse(fs.readFileSync(`${PASTA}${codigo}.json`, 'utf8')).pricing?.comparar ?? {};
const textos = (codigo) => Object.assign({}, ...cadeia(codigo).slice().reverse().map(ler));

test('só entram linhas em que algum plano difere, e o Obra Única só difere do PRO nas obras ativas e nas obras trazidas de arquivo', () => {
    for (const linha of LINHAS) assert.ok(!iguais(linha, 'gratis', 'pro'), linha.id);
    assert.deepEqual(LINHAS.filter((l) => !iguais(l, 'obraUnica', 'pro')).map((l) => l.id), ['obras', 'trazer']);
});

test('os números do app aparecem no texto de cada idioma', () => {
    // Só o algarismo, o espaço e a unidade de cada língua ficam com o texto.
    const NUMEROS = { tempoGratis: 30, tempoGratisNota: null, pdfGratis: 7, espacoGratis: ESPACO_MB.gratis, espacoPago: ESPACO_MB.pro / 1024, checklistsGratis: 3, contasPagoNota: 30, rGratis: 30, rGratisVarias: 30 };
    for (const { codigo } of IDIOMAS) {
        const t = textos(codigo);
        for (const [chave, numero] of Object.entries(NUMEROS)) {
            assert.deepEqual(t[chave].match(/\d+/g)?.map(Number).filter((n) => n !== 1) ?? [], numero === null ? [] : [numero], `${codigo} ${chave}: ${t[chave]}`);
        }
    }
});

test('toda chave usada pelo quadro e pelo ajudante existe, e nenhuma sobra', () => {
    const usadas = new Set(['titulo', 'quadro', 'item', 'primeiro', 'segundo', 'iguais', 'rGratis', 'rGratisVarias', 'rUnica', 'rPro', 'rMarca']);
    for (const l of LINHAS) {
        usadas.add(l.id);
        for (const c of [l, ...Object.values(l.celulas)]) for (const k of [c.valor, c.nota]) if (k) usadas.add(k);
    }
    for (const p of PERGUNTAS_DO_AJUDANTE) [p.texto, ...p.respostas.map((r) => r[1])].forEach((k) => usadas.add(k));
    assert.deepEqual(Object.keys(ler('pt-BR')).sort(), [...usadas].sort());
});

test('o ajudante aponta o menor plano que dá conta', () => {
    const plano = (obras, momento, logo) => planoIndicado({ obras, momento, logo }).plano;
    assert.equal(planoIndicado(RESPOSTAS_INICIAIS).plano, 'pro');
    for (const p of PERGUNTAS_DO_AJUDANTE) assert.ok(p.respostas.some(([valor]) => valor === RESPOSTAS_INICIAIS[p.id]), p.id);
    assert.equal(plano('uma', 'conhecer', 'nao'), 'gratis');
    assert.equal(plano('varias', 'conhecer', 'nao'), 'gratis');
    assert.equal(plano('uma', 'usar', 'nao'), 'obraUnica');
    assert.equal(plano('uma', 'conhecer', 'sim'), 'obraUnica');
    assert.equal(plano('varias', 'usar', 'nao'), 'pro');
    assert.equal(plano('varias', 'conhecer', 'sim'), 'pro');
    // Quem queria só conhecer lê por que o grátis não serve.
    assert.deepEqual(planoIndicado({ obras: 'uma', momento: 'conhecer', logo: 'sim' }).motivos, ['rMarca', 'rUnica']);
});

test('celular: o par do plano apontado e a troca dos lados nunca repetem um plano', () => {
    for (const id of PLANOS) {
        const par = parDoPlano(id);
        assert.ok(Object.values(par).includes(id) && par.a !== par.b);
        for (const lado of ['a', 'b']) for (const novo of PLANOS) {
            const depois = trocarLado(par, lado, novo);
            assert.equal(depois[lado], novo);
            assert.notEqual(depois.a, depois.b);
        }
    }
});
