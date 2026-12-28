// Trazer a obra de um arquivo (seção da página inicial e página própria): as cenas da planilha que vira obra, os passos, os
// formatos, para onde vai cada coisa e as perguntas. Só no idioma com rotas.trazer. De onde vem cada afirmação: docs/TRAZER.md.
// Módulo puro: a página, os dados estruturados, o llms.txt e os testes leem daqui.

// Uma cena: a aba da planilha e a tela do app em que ela aparece. A planilha é nossa e inventada, com os números da obra de
// demonstração, a mesma da tela: trocou a tela, confira os números. As linhas têm a altura das linhas da tela, para cada uma
// ficar ao lado do que ela vira:
//   passo: a altura de uma linha, em partes da altura da tela; base: o meio da primeira linha de `linhas` na tela;
//   nome: onde o nome da obra está na tela, em % (o contorno do fim da história);
//   linhas: as células de A a F, a F debaixo do celular (null = linha vazia). tipo 'titulo' (negrito), 'cabeca' (nome das colunas) ou 'entra' (a que tem
//   par na tela: ganha o visto quando a leitura passa por ela).
export const CENAS_DA_PLANILHA = [
    {
        id: 'cronograma',
        tela: 'ia_cronograma',
        passo: 0.0564,
        base: 0.0576,
        nome: { x: 3, y: 34.4, l: 82, a: 9.6 },
        linhas: [
            { tipo: 'titulo', celulas: ['controle'] },
            { celulas: ['obra'] },
            { celulas: ['cliente'] },
            { celulas: ['rua'] },
            null,
            { celulas: ['total', '480.000,00'] },
            { celulas: ['comecou', '27/07/2026'] },
            { celulas: ['entrega', '27/05/2027'] },
            { celulas: ['mestre', 'joao'] },
            null,
            { tipo: 'cabeca', celulas: ['etapa', 'inicio', 'fim', 'pronto', 'valor', 'anotado'] },
            { tipo: 'entra', celulas: ['preliminares', '27/07/2026', '27/09/2026', '100%', '24.000,00', 'feito'] },
            { tipo: 'entra', celulas: ['fundacoes', '27/08/2026', '27/10/2026', '100%', '72.000,00', 'feito'] },
            { tipo: 'entra', celulas: ['estrutura', '27/09/2026', '27/11/2026', '80%', '120.000,00', 'laje'] },
            { tipo: 'entra', celulas: ['alvenaria', '27/10/2026', '27/12/2026', '45%', '96.000,00', 'terreo'] },
            { tipo: 'entra', celulas: ['instalacoes', '27/11/2026', '27/01/2027', '10%', '72.000,00', 'tubos'] },
            { celulas: ['acabamentos', '27/12/2026', '27/02/2027', '0%', '96.000,00', 'piso'] },
        ],
    },
    {
        id: 'financeiro',
        tela: 'ia_contas',
        passo: 0.0557,
        base: 0.0125,
        nome: { x: 4, y: 7.4, l: 92, a: 7.6 },
        linhas: [
            { tipo: 'titulo', celulas: ['dinheiro'] },
            { tipo: 'cabeca', celulas: ['gastos', 'dia', null, null, 'valor', 'onde'] },
            { celulas: ['bloco', '15/12/2026', null, null, '8.400,00', 'ceramica'] },
            { celulas: ['aco', '24/11/2026', null, null, '15.840,00', 'ferragens'] },
            { celulas: ['concreto', '17/11/2026', null, null, '12.480,00', 'concreteira'] },
            null,
            { tipo: 'cabeca', celulas: ['oque', null, null, null, 'valor'] },
            { tipo: 'entra', celulas: ['recebido', null, null, null, '264.000,00'] },
            { tipo: 'entra', celulas: ['pago', null, null, null, '132.720,00'] },
            { tipo: 'cabeca', celulas: ['aVencer', 'dia', null, null, 'valor'] },
            { celulas: ['empreita', '29/12/2026', null, null, '3.840,00'] },
            { celulas: ['andaime', '05/01/2027', null, null, '1.680,00'] },
            { tipo: 'entra', celulas: ['apagar', null, null, null, '5.520,00'] },
            { tipo: 'entra', celulas: ['areceber', '12/01/2027', null, null, '72.000,00'] },
            { tipo: 'entra', celulas: ['sobra', null, null, null, '197.760,00'] },
            null,
            null,
        ],
    },
];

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
