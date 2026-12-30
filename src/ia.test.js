// A página da IA: nos 29 idiomas, com o endereço, os textos, as telas, os alvos e os artigos no lugar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CENAS, IAS, MOMENTOS, PASSOS, PERGUNTAS_DA_IA, PONTOS_DA_VOZ, PROVAS, CHAVES, alvoDaCena } from './ia.js';
import { CODIGOS, IDIOMAS, analisarCaminho, cadeia, caminhoIa } from './i18n/idiomas.js';
import { alternativosDaPagina, caminhoDaPagina } from './seo/paginas.js';
import { IDIOMAS_COM_TELAS_DA_IA, TELAS_DA_IA } from './telas.js';

const ler = (caminho) => JSON.parse(fs.readFileSync(new URL(caminho, import.meta.url), 'utf8'));
const textos = (codigo) => ler(`./i18n/textos/${codigo}.json`);
const demonstracao = (codigo) => ler(`./demonstracao/${codigo}.json`);
// O texto que a página mostra: o do idioma ou, na variante, o da base.
const texto = (codigo, chave) => cadeia(codigo).map((c) => chave.split('.').reduce((o, k) => o?.[k], textos(c))).find((v) => v !== undefined);
// O maior pedaço que os dois textos têm em comum.
function emComum(a, b) {
    let maior = '';
    for (let i = 0; i < a.length; i++) while (b.includes(a.slice(i, i + maior.length + 1)) && i + maior.length < a.length) maior = a.slice(i, i + maior.length + 1);
    return maior.trim();
}

test('endereço: a página existe em todos os idiomas, e a palavra de outro idioma leva à do idioma', () => {
    for (const { codigo, prefixo } of IDIOMAS) {
        assert.ok(caminhoIa(codigo), codigo);
        assert.deepEqual(analisarCaminho(caminhoIa(codigo)), { tipo: 'pagina', codigo, pagina: 'ia', canonico: null });
        const lido = analisarCaminho(`/${prefixo}/ia-para-obra`);
        assert.equal(lido.pagina, 'ia', codigo);
        assert.equal(lido.canonico, codigo === 'pt-BR' ? null : caminhoIa(codigo));
    }
    assert.equal(analisarCaminho('/PT-BR/ia-para-obra').canonico, '/pt-br/ia-para-obra');
    assert.equal(analisarCaminho('/pt-br/ia-para-obra/x').pagina, 'nao-encontrado');
});

test('hreflang: os 29 idiomas e o internacional', () => {
    const lista = alternativosDaPagina({ tipo: 'ia', codigo: 'pt-BR' });
    assert.deepEqual(lista.map((a) => a.hreflang), [...CODIGOS, 'x-default']);
    assert.equal(caminhoDaPagina({ tipo: 'ia', codigo: 'pt-BR' }), '/pt-br/ia-para-obra');
});

test('cada idioma-base tem todos os textos da página', () => {
    for (const { codigo } of IDIOMAS.filter((i) => !i.base)) {
        const { ia } = textos(codigo);
        const iguais = (objeto, ids, nome) => assert.deepEqual(Object.keys(objeto).sort(), [...ids].sort(), `${codigo} ${nome}`);
        iguais(ia.demo.cenas, CENAS.map((c) => c.id), 'cenas');
        iguais(ia.dia.momentos, MOMENTOS, 'momentos');
        iguais(ia.ligar.passos, PASSOS.map((p) => p.id), 'passos');
        iguais(ia.ligar.ias, IAS.map((i) => i.id), 'ias');
        iguais(ia.controle.provas, PROVAS.map((p) => p.id), 'controle');
        iguais(ia.dia.chaves.nomes, [...CHAVES.ligadas, ...CHAVES.desligadas], 'chaves');
        iguais(ia.voz.pontos, PONTOS_DA_VOZ, 'voz');
        iguais(ia.faq.itens, PERGUNTAS_DA_IA, 'perguntas');
    }
});

test('a conversa fala da obra e da etapa que a tela do idioma mostra, com os valores dela', () => {
    for (const codigo of CODIGOS) {
        const { planilha, contas } = demonstracao(codigo);
        const letras = /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(planilha.obra) ? 2 : 5;
        const fala = (chave) => texto(codigo, `ia.demo.cenas.${chave}`);
        assert.ok(emComum(planilha.obra, fala('contas.pedido')).length >= letras, `${codigo}: a obra no pedido das contas`);
        assert.ok(emComum(planilha.obra, texto(codigo, 'ia.controle.teste.previa')).length >= letras, `${codigo}: a obra no pedido de apagar`);
        assert.ok(emComum(planilha.etapas[2].nome, fala('cronograma.resposta')).length >= letras, `${codigo}: a etapa na resposta do cronograma`);
        for (const valor of ['total', 'mao', 'andaime']) {
            assert.ok(fala('contas.resposta').includes(`{{${valor}}}`), `${codigo}: ${valor}`);
            assert.ok(contas[valor], `${codigo}: ${valor} na demonstração`);
        }
    }
});

test('título e descrição cabem no Google', () => {
    for (const codigo of CODIGOS) {
        assert.ok(texto(codigo, 'ia.metaTitulo').length <= 60, `${codigo}: título`);
        assert.ok(texto(codigo, 'ia.metaDescricao').length <= 155, `${codigo}: descrição`);
    }
});

test('o alvo de cada cena cabe na tela do app', () => {
    for (const { tela } of [...CENAS, ...PASSOS, ...PROVAS, { tela: 'ia_chat' }]) assert.ok(TELAS_DA_IA.includes(tela), tela);
    for (const codigo of CODIGOS) {
        for (const cena of CENAS) {
            const a = alvoDaCena(codigo, cena);
            assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.l <= 100 && a.y + a.a <= 100, `${codigo} ${cena.id}`);
        }
    }
});

// Vermelho enquanto as telas de algum idioma não chegam (ferramentas/telas/telas_da_ia.py): a página não vai ao ar com a tela de outro
// idioma.
test('todo idioma tem as próprias telas da IA', () => {
    assert.deepEqual(CODIGOS.filter((c) => !IDIOMAS_COM_TELAS_DA_IA.includes(c)), []);
});
