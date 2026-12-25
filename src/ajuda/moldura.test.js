// Moldura de celular dos prints: o estilo sai do aparelho de quem abre.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { ESTILOS_DA_MOLDURA, HORA_DA_MOLDURA, estiloDaMoldura, pontaDaLinha } from './moldura.js';

const nav = (userAgent, maxTouchPoints = 0) => ({ userAgent, maxTouchPoints });

test('estilo da moldura: pílula nos aparelhos da Apple, furo no Android e nos outros', () => {
    assert.equal(estiloDaMoldura(nav('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15')), 'pilula');
    assert.equal(estiloDaMoldura(nav('Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X)')), 'pilula');
    assert.equal(estiloDaMoldura(nav('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 5)), 'pilula');
    assert.equal(estiloDaMoldura(nav('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36')), 'pilula');
    assert.equal(estiloDaMoldura(nav('Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Mobile')), 'furo');
    assert.equal(estiloDaMoldura(nav('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36')), 'furo');
    assert.equal(estiloDaMoldura(nav('Mozilla/5.0 (X11; Linux x86_64)')), 'furo');
    assert.equal(estiloDaMoldura(nav('')), 'furo');
    assert.equal(estiloDaMoldura(null), 'furo');
});

test('os dois estilos e a hora fixa (nunca 9:41, a hora que a Apple usa nas imagens dela)', () => {
    assert.deepEqual(ESTILOS_DA_MOLDURA, ['pilula', 'furo']);
    assert.match(HORA_DA_MOLDURA, /^\d{1,2}:\d{2}$/);
    assert.notEqual(HORA_DA_MOLDURA, '9:41');
});

// public/tema.js roda antes do site (decide a moldura sem piscar) e não pode importar nada: a regra está escrita nele de
// novo. Aqui as duas são postas lado a lado.
test('public/tema.js escolhe a mesma moldura para cada aparelho', () => {
    const codigo = fs.readFileSync(new URL('../../public/tema.js', import.meta.url), 'utf8');
    const agentes = [
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15', 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X)',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36', 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Mobile',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', 'Mozilla/5.0 (X11; Linux x86_64)', '',
    ];
    for (const userAgent of agentes) {
        const atributos = {};
        const raiz = { setAttribute: (n, v) => { atributos[n] = v; }, getAttribute: (n) => atributos[n] ?? null, removeAttribute: (n) => { delete atributos[n]; } };
        const window = { navigator: { userAgent }, localStorage: { getItem: () => null }, matchMedia: () => ({ matches: false }), setTimeout: () => 0 };
        vm.runInNewContext(codigo, { window, document: { documentElement: raiz } });
        assert.equal(atributos['data-moldura'], estiloDaMoldura(nav(userAgent)), userAgent);
    }
});

test('a faixa da hora: lisa sobre uma tela do app, mesmo com letra cortada na linha; a imagem continua numa foto', () => {
    const fundo = [242, 244, 249], cartao = [255, 255, 255], letra = [16, 18, 20];
    const linha = (cor) => Array.from({ length: 64 }, (_, i) => cor(i));
    const tela = pontaDaLinha(linha((i) => (i < 4 || i > 59 ? fundo : i % 7 === 0 ? letra : cartao)));
    assert.equal(tela.fundo.length, 8);
    assert.ok(!tela.fundo.includes(letra));
    assert.ok(tela.claridade > 0.8);
    assert.equal(pontaDaLinha(linha((i) => (i < 50 ? [127, 166, 216] : [217, 108, 58]))).fundo, null);
});
