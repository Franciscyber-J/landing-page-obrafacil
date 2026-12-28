// Trazer a obra de um arquivo: só no idioma com rotas.trazer, com o endereço, os textos e as telas no lugar, e sem promessa que o
// app não cumpre.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CENAS_DA_PLANILHA, DESTINOS, FORMATOS, PASSOS_DE_TRAZER, PERGUNTAS_DE_TRAZER, PLANOS_DE_TRAZER, leituraDaCena, medirTrazer } from './trazer.js';
import { linkComecar } from './comecar.js';
import { IDIOMAS, analisarCaminho, caminhoInicio, caminhoTrazer } from './i18n/idiomas.js';
import { TELAS, TELAS_NOVAS, idiomaDasTelas } from './telas.js';

const COM_PAGINA = IDIOMAS.filter((i) => i.rotas.trazer).map((i) => i.codigo);
const textos = (codigo) => JSON.parse(fs.readFileSync(new URL(`./i18n/textos/${codigo}.json`, import.meta.url), 'utf8'));

test('endereço: abre no idioma que tem a página; nos outros, a palavra leva à página inicial deles', () => {
    assert.deepEqual(COM_PAGINA, ['pt-BR']);
    for (const { codigo, prefixo } of IDIOMAS) {
        const lido = analisarCaminho(`/${prefixo}/importar-planilha-de-obra`);
        if (COM_PAGINA.includes(codigo)) {
            assert.deepEqual(analisarCaminho(caminhoTrazer(codigo)), { tipo: 'pagina', codigo, pagina: 'trazer', canonico: null });
        } else {
            assert.equal(caminhoTrazer(codigo), null);
            assert.equal(lido.canonico, caminhoInicio(codigo), codigo);
        }
    }
    assert.equal(analisarCaminho('/PT-BR/importar-planilha-de-obra').canonico, '/pt-br/importar-planilha-de-obra');
});

test('textos e telas de cada idioma com a página', () => {
    for (const codigo of COM_PAGINA) {
        const { trazer } = textos(codigo);
        const iguais = (objeto, ids) => assert.deepEqual(Object.keys(objeto).sort(), [...ids].sort(), codigo);
        iguais(trazer.passos, PASSOS_DE_TRAZER);
        iguais(trazer.pagina.formatos.itens, FORMATOS.map((f) => f.id));
        iguais(trazer.pagina.destinos.itens, DESTINOS);
        iguais(trazer.pagina.planos.itens, PLANOS_DE_TRAZER);
        iguais(trazer.pagina.faq.itens, PERGUNTAS_DE_TRAZER);
        iguais(trazer.planilha.cenas, CENAS_DA_PLANILHA.map((c) => c.id));
        const palavras = CENAS_DA_PLANILHA.flatMap((c) => c.linhas).flatMap((l) => l?.celulas ?? []).filter((v) => v && /^[a-z]/i.test(v));
        iguais(trazer.planilha.celulas, new Set(palavras));
        for (const { tela } of CENAS_DA_PLANILHA) {
            assert.ok(TELAS.includes(tela) || TELAS_NOVAS[tela]?.idiomas.includes(idiomaDasTelas(codigo)), `${codigo} ${tela}`);
        }
        assert.ok(trazer.metaTitulo.length <= 60 && trazer.metaDescricao.length <= 155, 'tamanho no Google');
    }
});

// Decisão do Francis (27/12/2026, 21h06): nada que prometa o que não foi medido, e nada que faça pensar em erro.
test('o texto não promete demais nem fala de erro', () => {
    const tudo = JSON.stringify(textos('pt-BR').trazer);
    assert.doesNotMatch(tudo, /importa tudo|sem erro|100% (das|dos|da|do)|um clique|minutos?\b|segundos?\b|na hora certa/i);
    assert.doesNotMatch(tudo, /não entend|dúvida|corrig|falh|erro\b|problema/i);
});

test('a planilha: as contas fecham e as linhas cabem na altura da tela', () => {
    const [cronograma, financeiro] = CENAS_DA_PLANILHA;
    const valor = (cena, nome) => Number(cena.linhas.find((l) => l?.celulas[0] === nome).celulas[4].replace(/\./g, '').replace(',', '.'));
    const etapas = cronograma.linhas.slice(11).map((l) => valor(cronograma, l.celulas[0]));
    assert.equal(etapas.reduce((a, b) => a + b), 480000);
    assert.equal(valor(financeiro, 'empreita') + valor(financeiro, 'andaime'), valor(financeiro, 'apagar'));
    assert.equal(valor(financeiro, 'recebido') - valor(financeiro, 'pago') - valor(financeiro, 'apagar') + valor(financeiro, 'areceber'), valor(financeiro, 'sobra'));
    for (const { base, passo, linhas } of CENAS_DA_PLANILHA) assert.ok(base + (linhas.length - 1) * passo < 1.02);
});

test('a leitura: uma linha de cada vez, sempre para baixo, e mais curta no mesmo desenho', () => {
    for (const cena of CENAS_DA_PLANILHA) {
        const { total, pontos, chegadas } = leituraDaCena(cena);
        assert.ok(total > 3500 && total < 5500, `${cena.id}: ${total}`);
        assert.ok(pontos.every((p, i) => !i || (p.em > pontos[i - 1].em && p.y > pontos[i - 1].y)));
        assert.deepEqual([pontos[0].y, pontos.at(-1).y, pontos.at(-1).em], [0, 1, total]);
        assert.ok(chegadas.every((c, i) => !i || c.em - chegadas[i - 1].em >= 500), 'dá tempo de ver cada uma');
        assert.equal(Math.round(leituraDaCena(cena, 0.7).total), Math.round(total * 0.7));
    }
});

test('o clique conta à parte, com o mesmo destino', () => {
    const link = linkComecar('pt-BR', { userAgent: 'Android' });
    assert.deepEqual(medirTrazer(link, 'trazer'), { href: link.href, 'data-conversao': 'trazer_loja_android' });
});
