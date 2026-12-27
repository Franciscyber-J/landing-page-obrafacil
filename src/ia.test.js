// A página da IA: só no idioma com rotas.ia, com o endereço, os textos, as telas e os artigos no lugar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CENAS, IAS, MOMENTOS, PASSOS, PERGUNTAS_DA_IA, PONTOS_DA_VOZ, PROVAS, CHAVES } from './ia.js';
import { IDIOMAS, analisarCaminho, caminhoIa, caminhoInicio } from './i18n/idiomas.js';
import { alternativosDaPagina, caminhoDaPagina } from './seo/paginas.js';
import { TELAS, TELAS_NOVAS, idiomaDasTelas } from './telas.js';

const COM_IA = IDIOMAS.filter((i) => i.rotas.ia).map((i) => i.codigo);
const textos = (codigo) => JSON.parse(fs.readFileSync(new URL(`./i18n/textos/${codigo}.json`, import.meta.url), 'utf8'));

test('endereço: abre no idioma que tem a página; nos outros, a palavra leva à página inicial deles', () => {
    assert.ok(COM_IA.includes('pt-BR'));
    for (const { codigo, prefixo } of IDIOMAS) {
        const lido = analisarCaminho(`/${prefixo}/ia-para-obra`);
        if (COM_IA.includes(codigo)) {
            assert.equal(lido.pagina, 'ia', codigo);
            assert.deepEqual(analisarCaminho(caminhoIa(codigo)), { tipo: 'pagina', codigo, pagina: 'ia', canonico: null });
        } else {
            assert.equal(caminhoIa(codigo), null);
            assert.equal(lido.canonico, caminhoInicio(codigo), codigo);
        }
    }
    assert.equal(analisarCaminho('/PT-BR/ia-para-obra').canonico, '/pt-br/ia-para-obra');
    assert.equal(analisarCaminho('/pt-br/ia-para-obra/x').pagina, 'nao-encontrado');
});

test('hreflang: só os idiomas que têm a página', () => {
    const lista = alternativosDaPagina({ tipo: 'ia', codigo: 'pt-BR' }).filter((a) => a.hreflang !== 'x-default');
    assert.deepEqual(lista.map((a) => a.hreflang), COM_IA);
    assert.equal(caminhoDaPagina({ tipo: 'ia', codigo: 'pt-BR' }), '/pt-br/ia-para-obra');
});

test('cada idioma com a página tem todos os textos e as telas dela no próprio idioma', () => {
    for (const codigo of COM_IA.filter((c) => !IDIOMAS.find((i) => i.codigo === c).base)) {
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
    for (const codigo of COM_IA) {
        for (const tela of [...CENAS, ...PASSOS, ...PROVAS, { tela: 'ia_chat' }].map((x) => x.tela)) {
            assert.ok(TELAS.includes(tela) || TELAS_NOVAS[tela]?.idiomas.includes(idiomaDasTelas(codigo)), `${codigo} ${tela}`);
        }
    }
});

test('o alvo de cada cena cabe na tela do app', () => {
    for (const { id, alvo } of CENAS) assert.ok(alvo.x >= 0 && alvo.y >= 0 && alvo.x + alvo.l <= 100 && alvo.y + alvo.a <= 100, id);
});
