// Telas do app no site (src/telas.js): a lista dos idiomas com telas bate com as pastas e com o cadastro dos idiomas,
// cada tela tem os dois temas e o tamanho dos aparelhos do site, e idioma sem telas mostra as do primeiro da cadeia que tiver.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
    ALTURA_DA_TELA, ALTURA_LARGA, COM_CAPA, IDIOMAS_COM_TELAS, LARGURA_DA_TELA, LARGURA_LARGA, TELAS, TELAS_LARGAS,
    IDIOMAS_COM_TELAS_DA_IA, TELAS_DA_IA, TELAS_NOVAS, TEMAS_DA_TELA, idiomaDaTela, idiomaDasTelas, medidasDasTelas, telaDoIdioma,
} from './telas.js';
import { CODIGOS } from './i18n/idiomas.js';

const PASTA = new URL('../public/telas/', import.meta.url);

// Largura e altura de um .webp, lidas do cabeçalho (VP8, VP8L ou VP8X), sem biblioteca.
function tamanhoDoWebp(arquivo) {
    const b = fs.readFileSync(arquivo);
    assert.equal(b.toString('ascii', 0, 4), 'RIFF', `${arquivo}: não é RIFF`);
    assert.equal(b.toString('ascii', 8, 12), 'WEBP', `${arquivo}: não é WEBP`);
    const tipo = b.toString('ascii', 12, 16);
    if (tipo === 'VP8 ') return { largura: b.readUInt16LE(26) & 0x3fff, altura: b.readUInt16LE(28) & 0x3fff };
    if (tipo === 'VP8L') {
        const v = b.readUInt32LE(21);
        return { largura: (v & 0x3fff) + 1, altura: ((v >> 14) & 0x3fff) + 1 };
    }
    if (tipo === 'VP8X') return { largura: b.readUIntLE(24, 3) + 1, altura: b.readUIntLE(27, 3) + 1 };
    throw new Error(`${arquivo}: formato ${tipo} desconhecido`);
}

test('IDIOMAS_COM_TELAS = as pastas de public/telas, cada uma só com as telas da lista, claras e escuras, no tamanho certo', () => {
    const pastas = fs.readdirSync(PASTA).filter((n) => fs.statSync(new URL(n, PASTA)).isDirectory()).sort();
    assert.deepEqual([...IDIOMAS_COM_TELAS].sort(), pastas);
    const grupos = [
        [[...TELAS, ...TELAS_DA_IA, ...Object.keys(TELAS_NOVAS)], { largura: LARGURA_DA_TELA, altura: ALTURA_DA_TELA }],
        [TELAS_LARGAS, { largura: LARGURA_LARGA, altura: ALTURA_LARGA }],
    ];
    for (const codigo of IDIOMAS_COM_TELAS) {
        const esperados = new Set();
        for (const [telas, tamanho] of grupos) {
            for (const tela of telas) {
                if (TELAS_DA_IA.includes(tela) && !IDIOMAS_COM_TELAS_DA_IA.includes(codigo)) continue;
                if (TELAS_NOVAS[tela] && !TELAS_NOVAS[tela].idiomas.includes(codigo)) continue;
                for (const tema of TEMAS_DA_TELA) {
                    const nome = `${tela}_${tema}.webp`;
                    const arquivo = new URL(`${codigo}/${nome}`, PASTA);
                    esperados.add(nome);
                    assert.ok(fs.existsSync(arquivo), `${codigo}/${nome}`);
                    assert.deepEqual(tamanhoDoWebp(arquivo), tamanho, `${codigo}/${nome}`);
                }
            }
        }
        // Tela que o site não usa mais não fica para trás (iria para o servidor sem ninguém ver).
        assert.deepEqual(fs.readdirSync(new URL(`${codigo}/`, PASTA)).filter((n) => !esperados.has(n)), [], codigo);
    }
});

test('COM_CAPA: só telas de celular que existem', () => {
    for (const tela of COM_CAPA) assert.ok(TELAS.includes(tela) || TELAS_DA_IA.includes(tela), tela);
});

test('todo idioma do cadastro tem as telas no próprio idioma', () => {
    assert.deepEqual([...IDIOMAS_COM_TELAS].sort(), [...CODIGOS].sort());
    for (const codigo of CODIGOS) assert.equal(idiomaDasTelas(codigo), codigo);
});

test('aparelhos com a proporção das telas (CSS) e as imagens com a largura e a altura (nada pula ao carregar)', () => {
    const css = fs.readFileSync(new URL('components/aparelho/Aparelho.module.css', import.meta.url), 'utf8');
    const razoes = [...css.matchAll(/aspect-ratio:\s*(\d+)\s*\/\s*(\d+);/g)].map((m) => Number(m[1]) / Number(m[2]));
    const tem = (l, a) => razoes.some((r) => Math.abs(r - l / a) < 0.001);
    assert.equal(razoes.length, 2);
    assert.ok(tem(LARGURA_DA_TELA, ALTURA_DA_TELA), 'celular');
    assert.ok(tem(LARGURA_LARGA, ALTURA_LARGA), 'notebook');
    const jsx = fs.readFileSync(new URL('components/aparelho/Aparelho.jsx', import.meta.url), 'utf8');
    for (const nome of ['LARGURA_DA_TELA', 'ALTURA_DA_TELA', 'LARGURA_LARGA', 'ALTURA_LARGA']) assert.ok(jsx.includes(`{${nome}}`), nome);
});

test('idioma sem telas usa as do primeiro idioma da cadeia que tiver', () => {
    assert.equal(idiomaDasTelas('pt-BR'), 'pt-BR');
    assert.equal(idiomaDasTelas('es-MX'), 'es-MX');
    assert.equal(idiomaDasTelas('fr-FR'), 'fr-FR');
    assert.equal(idiomaDasTelas('ar-SA'), 'ar-SA');
    // Código fora do cadastro: a cadeia termina no inglês internacional.
    assert.equal(idiomaDasTelas('xx-XX'), 'en-US');
});

test('telas da IA: as do idioma, com as medidas delas; até elas chegarem, as do pt-BR com as medidas do pt-BR', () => {
    for (const codigo of CODIGOS) {
        const de = IDIOMAS_COM_TELAS_DA_IA.includes(codigo) ? codigo : 'pt-BR';
        assert.equal(idiomaDaTela(codigo, 'ia_contas'), de);
        assert.equal(idiomaDaTela(codigo, 'etapas'), codigo);
        assert.equal(medidasDasTelas(codigo), medidasDasTelas(de));
    }
});

test('TELAS_NOVAS: cada idioma da lista tem o print, e no lugar fica uma tela que todos têm', () => {
    for (const [nome, { idiomas, noLugar }] of Object.entries(TELAS_NOVAS)) {
        assert.ok(!TELAS.includes(nome), `${nome} já está em TELAS: tire de TELAS_NOVAS`);
        assert.ok(TELAS.includes(noLugar.tela), `${nome}: a tela do lugar (${noLugar.tela}) tem de estar em TELAS`);
        assert.ok(noLugar.alt, `${nome}: falta o texto alternativo da tela do lugar`);
        assert.equal(new Set(idiomas).size, idiomas.length, `${nome}: idioma repetido`);
        for (const codigo of idiomas) {
            assert.ok(IDIOMAS_COM_TELAS.includes(codigo), `${nome}: ${codigo} não está em IDIOMAS_COM_TELAS`);
            for (const tema of TEMAS_DA_TELA) {
                assert.ok(fs.existsSync(new URL(`${codigo}/${nome}_${tema}.webp`, PASTA)), `${codigo}/${nome}_${tema}.webp`);
            }
        }
        assert.ok(idiomas.length < IDIOMAS_COM_TELAS.length, `${nome}: todos os idiomas têm o print; passe para TELAS`);
    }
});

test('telaDoIdioma: tela de TELAS fica como está, em todos os idiomas (a checklist também)', () => {
    for (const codigo of ['pt-BR', 'en-US', 'fr-FR', 'ar-SA', 'ja-JP']) {
        assert.deepEqual(telaDoIdioma(codigo, 'rdo_dia', 'hero.telas.diario'), { tela: 'rdo_dia', alt: 'hero.telas.diario' });
        assert.deepEqual(
            telaDoIdioma(codigo, 'checklist', 'recursos.itens.checklists.tela'),
            { tela: 'checklist', alt: 'recursos.itens.checklists.tela' },
        );
    }
});

test('telaDoIdioma: tela nova sem print no idioma mostra a do lugar', async (t) => {
    // Simula uma tela nova só no pt-BR (o objeto é o mesmo que telas.js usa).
    TELAS_NOVAS.teste = { idiomas: ['pt-BR'], noLugar: { tela: 'etapas', alt: 'hero.telas.cronograma' } };
    t.after(() => { delete TELAS_NOVAS.teste; });
    assert.deepEqual(telaDoIdioma('pt-BR', 'teste', 'x'), { tela: 'teste', alt: 'x' });
    assert.deepEqual(telaDoIdioma('ja-JP', 'teste', 'x'), { tela: 'etapas', alt: 'hero.telas.cronograma' });
});
