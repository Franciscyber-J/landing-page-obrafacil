// Trazer a obra de um arquivo (seção da página inicial e página própria): as cenas da planilha que vira obra, os passos, os
// formatos, para onde vai cada coisa e as perguntas. Só no idioma com rotas.trazer. De onde vem cada afirmação: docs/TRAZER.md.
// Módulo puro: a página, os dados estruturados, o llms.txt e os testes leem daqui.

import { medidasDasTelas } from './telas.js';

// Uma cena: a aba da planilha e a tela do app em que ela aparece. A planilha é nossa e inventada, com os dados da obra de
// demonstração do idioma, os mesmos da tela.
//   linhas: as células de A a F, a F debaixo do celular (null = linha vazia). tipo 'titulo' (negrito), 'cabeca' (nome das colunas) ou 'entra' (a que tem
//   par na tela: ganha o visto quando a leitura passa por ela).
//   Célula com "=": dado da obra de demonstração (nome, data, valor), de src/demonstracao/<idioma>.json. As outras são palavras de
//   trazer.planilha.celulas.
const etapa = (n, anotado, tipo = 'entra') => ({
    tipo, celulas: [...['nome', 'inicio', 'fim', 'pronto', 'valor'].map((campo) => `=etapas.${n}.${campo}`), anotado],
});
export const CENAS_DA_PLANILHA = [
    {
        id: 'cronograma',
        tela: 'ia_cronograma',
        linhas: [
            { tipo: 'titulo', celulas: ['controle'] },
            { celulas: ['=obra'] },
            { celulas: ['=cliente'] },
            { celulas: ['=rua'] },
            null,
            { celulas: ['total', '=contrato'] },
            { celulas: ['comecou', '=comecou'] },
            { celulas: ['entrega', '=entrega'] },
            { celulas: ['=funcao', '=mestre'] },
            null,
            { tipo: 'cabeca', celulas: ['etapa', 'inicio', 'fim', 'pronto', 'valor', 'anotado'] },
            etapa(0, 'feito'),
            etapa(1, 'feito'),
            etapa(2, 'laje'),
            etapa(3, 'terreo'),
            etapa(4, 'tubos'),
            etapa(5, 'piso', undefined),
        ],
    },
    {
        id: 'financeiro',
        tela: 'ia_contas',
        linhas: [
            { tipo: 'titulo', celulas: ['dinheiro'] },
            { tipo: 'cabeca', celulas: ['gastos', 'dia', null, null, 'valor', 'onde'] },
            { celulas: ['bloco', '=gastos.0.dia', null, null, '=gastos.0.valor', 'ceramica'] },
            { celulas: ['aco', '=gastos.1.dia', null, null, '=gastos.1.valor', 'ferragens'] },
            { celulas: ['concreto', '=gastos.2.dia', null, null, '=gastos.2.valor', 'concreteira'] },
            null,
            { tipo: 'cabeca', celulas: ['oque', null, null, null, 'valor'] },
            { tipo: 'entra', celulas: ['recebido', null, null, null, '=recebido'] },
            { tipo: 'entra', celulas: ['pago', null, null, null, '=pago'] },
            { tipo: 'cabeca', celulas: ['aVencer', 'dia', null, null, 'valor'] },
            { celulas: ['empreita', '=contas.0.dia', null, null, '=contas.0.valor'] },
            { celulas: ['andaime', '=contas.1.dia', null, null, '=contas.1.valor'] },
            { tipo: 'entra', celulas: ['apagar', null, null, null, '=aPagar'] },
            { tipo: 'entra', celulas: ['areceber', '=contas.2.dia', null, null, '=contas.2.valor'] },
            { tipo: 'entra', celulas: ['sobra', null, null, null, '=sobra'] },
            null,
            null,
        ],
    },
];

// O texto de uma célula, pelo tradutor do idioma.
export const textoDaCelula = (t, celula) => t(celula.startsWith('=') ? `demonstracao.planilha.${celula.slice(1)}` : `trazer.planilha.celulas.${celula}`);

// A cena com as medidas da tela do idioma. As linhas têm a altura das linhas da tela, para cada uma ficar ao lado do que ela vira:
//   passo: a altura de uma linha, em partes da altura da tela; base: o meio da primeira linha de `linhas` na tela;
//   nome: onde o nome da obra está na tela, em % (o contorno do fim da história).
export const cenaDoIdioma = (codigo, n) => ({ ...CENAS_DA_PLANILHA[n], ...medidasDasTelas(codigo).planilha[CENAS_DA_PLANILHA[n].tela] });

// A leitura de uma cena, em ms: o fio desce depressa até a primeira linha que entra na obra, passa devagar por elas, uma de cada
// vez, e termina a tela. ritmo: 1 na página inicial; menor, mais curta.
// Devolve { total, pontos: [{ em, y }] (y em partes da altura da tela), chegadas: [{ linha, em }] }.
export function leituraDaCena({ base, passo, linhas }, ritmo = 1) {
    const entram = linhas.flatMap((l, n) => (l?.tipo === 'entra' ? [{ linha: n, y: base + n * passo }] : []));
    const pontos = [{ em: 0, y: 0 }];
    const chegadas = [];
    let em = 0;
    let y = 0;
    entram.forEach((e, n) => {
        em += n === 0 ? 350 + 1700 * e.y : 540 + 1500 * Math.max(0, e.y - y - passo);
        y = e.y;
        pontos.push({ em, y });
        chegadas.push({ linha: e.linha, em });
    });
    em += 450 + 900 * (1 - y);
    pontos.push({ em, y: 1 });
    return {
        total: em * ritmo,
        pontos: pontos.map((p) => ({ em: p.em * ritmo, y: p.y })),
        chegadas: chegadas.map((c) => ({ ...c, em: c.em * ritmo })),
    };
}

export const PASSOS_DE_TRAZER = ['escolha', 'olhada', 'criada'];

// Os arquivos que o app lê hoje, com a extensão (igual em todos os idiomas).
export const FORMATOS = [
    { id: 'excel', arquivo: '.xlsx' },
    { id: 'google', arquivo: '.xlsx' },
    { id: 'csv', arquivo: '.csv' },
    { id: 'project', arquivo: '.xml' },
    { id: 'projectlibre', arquivo: '.pod' },
    { id: 'gantt', arquivo: '.gan' },
];

// O que vem do arquivo e a parte do app em que entra.
export const DESTINOS = ['etapas', 'valores', 'dinheiro', 'contas', 'equipe', 'compras', 'ferramentas', 'recados'];

export const PLANOS_DE_TRAZER = ['gratis', 'obraUnica', 'pro'];

export const PERGUNTAS_DE_TRAZER = ['mudar', 'arrumar', 'project', 'varios', 'quantas', 'convite', 'aparelho', 'privacidade'];

// O clique no "Começar grátis" daqui conta à parte (public/tag-google.js): o lugar vai na frente do destino de sempre.
export function medirTrazer(link, lugar) {
    return { ...link, 'data-conversao': `${lugar}_${link['data-conversao']}` };
}
