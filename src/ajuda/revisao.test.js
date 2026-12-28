// O visual da Central de 27/12/2026 (1B e 2B): a arrumação do assunto, os ícones, o "Veja também" e o recorte do print.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrumarAssunto, iconeDoArtigo, iconeDoAssunto, temIconesProprios } from './assunto.js';
import { ESPELHADOS, ICONES } from './icones.js';
import { PROPORCAO_ESPERADA, recorteDoPrint } from './recorte.js';
import { lerTexto, separarVejaTambem } from './texto.js';

const itens = (n) => Array.from({ length: n }, (_, i) => ({ id: `a${i + 1}` }));
const ids = (g) => g.map((x) => [x.nome, x.itens.map((i) => i.id)]);
const modulo = {
    icone: 'assignment',
    destaques: [{ artigo: 'sumido', passo: 2 }, { artigo: 'a2', passo: 3 }],
    grupos: [
        { id: 'g1', nome: 'Um', artigos: ['a1', 'a2', 'a3'] },
        { id: 'g2', nome: 'Dois', artigos: ['a4', 'a5', 'fora'] },
        { id: 'g3', nome: 'Vazio', artigos: ['outro'] },
    ],
    icones: { a1: 'lapis', a2: 'nome-que-nao-existe', a3: 'constructor' },
};

test('assunto: o destaque é o primeiro à vista e não se repete no grupo; grupo vazio some; sem grupo vai para o fim', () => {
    const r = arrumarAssunto(modulo, itens(8));
    assert.equal(r.destaque.id, 'a2');
    assert.equal(r.passo, 3);
    assert.deepEqual(ids(r.grupos), [['Um', ['a1', 'a3']], ['Dois', ['a4', 'a5']], [null, ['a6', 'a7', 'a8']]]);
});

test('assunto: menos de 4 sem destaque; menos de 6 fora o destaque, ou um grupo só, é a lista direta', () => {
    assert.equal(arrumarAssunto(modulo, itens(3)).destaque, null);
    assert.deepEqual(ids(arrumarAssunto(modulo, itens(6)).grupos), [[null, ['a1', 'a3', 'a4', 'a5', 'a6']]]);
    const um = { ...modulo, grupos: [modulo.grupos[0]] };
    assert.deepEqual(ids(arrumarAssunto(um, itens(8)).grupos), [[null, ['a1', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8']]]);
});

test('assunto: conteúdo publicado antes (sem os campos), módulo ausente e lista vazia', () => {
    const antigo = { icone: 'rocket' };
    assert.deepEqual(ids(arrumarAssunto(antigo, itens(7)).grupos), [[null, itens(7).map((i) => i.id)]]);
    assert.equal(arrumarAssunto(antigo, itens(7)).destaque, null);
    assert.deepEqual(arrumarAssunto(null, []), { destaque: null, passo: 1, grupos: [] });
    assert.equal(temIconesProprios(antigo), false);
    assert.equal(iconeDoArtigo(antigo, 'a1'), 'foguete');
});

test('ícones: o do artigo; nome que o site não tem vira o do assunto; todo assunto tem desenho', () => {
    assert.equal(iconeDoArtigo(modulo, 'a1'), 'lapis');
    assert.equal(iconeDoArtigo(modulo, 'a2'), 'prancheta');
    assert.equal(iconeDoArtigo(modulo, 'a3'), 'prancheta');
    assert.equal(iconeDoAssunto({ icone: 'novo' }), 'livro');
    for (const nome of ['livro', 'expandir', iconeDoAssunto(modulo), ...ESPELHADOS]) assert.ok(ICONES[nome]?.length, nome);
});

const separar = (texto, pode) => {
    const { texto: blocos, links } = separarVejaTambem(lerTexto(texto), pode);
    const linha = (p) => p.map((x) => x.texto).join('');
    return { linhas: blocos.flatMap((b) => (b.tipo === 'lista' ? b.itens.map((i) => `- ${linha(i)}`) : [linha(b.pedacos)])), links: links.map((l) => l.id) };
};

test('"Veja também": o link sozinho na linha ou no item sai do texto; o do meio da frase fica', () => {
    assert.deepEqual(separar('Toque em **Novo**.\n- [Um](artigo:um).\n- Veja [Dois](artigo:dois) antes.\n[Três](artigo:tres)'), {
        linhas: ['Toque em Novo.', '- Veja Dois antes.'], links: ['um', 'tres'],
    });
    assert.deepEqual(separar('- [Um](artigo:um)'), { linhas: [], links: ['um'] });
});

test('"Veja também": o que fecha o texto depois dos dois-pontos, só se for o único e a pessoa puder abrir', () => {
    assert.deepEqual(separar('Abra.\n- Vem do cadastro: [Um](artigo:um).'), { linhas: ['Abra.', '- Vem do cadastro:'], links: ['um'] });
    assert.deepEqual(separar('名簿：[Um](artigo:um)。'), { linhas: ['名簿：'], links: ['um'] });
    assert.deepEqual(separar('Vem do cadastro: [Um](artigo:um)', () => false), { linhas: ['Vem do cadastro: Um'], links: [] });
    assert.deepEqual(separar('- A: [Um](artigo:um)\n- B: [Dois](artigo:dois)').links, []);
    assert.deepEqual(separar('- [Z](artigo:z)\n- A: [Um](artigo:um)').links, ['um', 'z']);
    assert.equal(separarVejaTambem(lerTexto('A: [Um](artigo:um)')).continuaNoCartao, true);
    assert.equal(separarVejaTambem(lerTexto('A.\n[Um](artigo:um)')).continuaNoCartao, false);
});

test('recorte: círculo só no alvo pequeno e quase quadrado, com o centro no mesmo lugar; sem marcação, só a proporção', () => {
    assert.deepEqual(recorteDoPrint(null), { redondo: false, variaveis: { '--p': PROPORCAO_ESPERADA } });
    const botao = { x: 0.03, y: 0.9, largura: 0.94, altura: 0.06 };
    assert.deepEqual(recorteDoPrint(botao, 2).variaveis, { '--p': 2, '--x': 0.03, '--y': 0.9, '--la': 0.94, '--al': 0.06 });
    const icone = { x: 0.8, y: 0.05, largura: 0.1, altura: 0.05 };
    const { redondo, variaveis: v } = recorteDoPrint(icone, 2);
    assert.equal(redondo, true);
    assert.ok(Math.abs(v['--la'] - v['--al'] * 2) < 1e-9);
    assert.ok(Math.abs(v['--x'] + v['--la'] / 2 - 0.85) < 1e-9 && Math.abs(v['--y'] + v['--al'] / 2 - 0.075) < 1e-9);
    assert.equal(recorteDoPrint({ x: 0, y: 0, largura: 0.5, altura: 0.25 }, 2).redondo, false);
});
