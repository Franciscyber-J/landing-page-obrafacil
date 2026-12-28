// O que a página inicial lista, e em que ordem: os recursos (cada um com a tela real do app que o mostra) e as
// perguntas frequentes. A página (Recursos.jsx, Perguntas.jsx), os dados estruturados (src/seo/dadosEstruturados.js)
// e o llms.txt (src/seo/llms.js) leem daqui, para as três listas nunca ficarem diferentes.
// Sem React e sem navegador: o build e os testes usam (src/inicio.test.js confere com os textos e as telas).

import { caminhoTrazer } from './i18n/idiomas.js';

// Os cinco primeiros aparecem cada um com a tela inteira do app: `tela` no celular e `larga` no notebook (src/telas.js),
// `alt` é o texto alternativo e `vinheta` o desenho da maquete (public/maquete/). Os outros quatro são só texto.
export const RECURSOS = [
    { id: 'cronograma', tela: 'etapas', larga: 'pc_etapas', alt: 'hero.telas.cronograma', vinheta: 'etapas' },
    { id: 'diario', tela: 'rdo_dia', larga: 'pc_novo_rdo', alt: 'hero.telas.diario', vinheta: 'dia' },
    { id: 'checklists', tela: 'checklist', larga: 'pc_checklists', alt: 'recursos.itens.checklists.tela', vinheta: 'conferir' },
    { id: 'financeiro', tela: 'financeiro', larga: 'pc_financeiro', alt: 'hero.telas.financeiro', vinheta: 'contas' },
    { id: 'equipe', tela: 'folha', larga: 'pc_folha', alt: 'recursos.itens.equipe.texto', vinheta: 'equipe' },
    { id: 'compras' },
    { id: 'marca' },
    { id: 'offline' },
    { id: 'aparelhos' },
];

// Os papéis na obra (equipe.papeis.<id>), com a tela que cada um vê.
export const PAPEIS = [
    { id: 'gestor', tela: 'resumo', larga: 'pc_resumo' },
    { id: 'engenheiro', tela: 'papel_engenheiro', larga: 'pc_engenheiro' },
    { id: 'equipe', tela: 'papel_equipe', larga: 'pc_equipe' },
    { id: 'cliente', tela: 'portal', larga: 'pc_portal' },
];

// Perguntas frequentes (faq.q<n> e faq.a<n>), na ordem em que aparecem. O número é o da chave, não a posição: a
// pergunta dos Checklists (11, app 2.0.1) fica junto das que falam do que o app faz.
export const PERGUNTAS = [1, 2, 3, 4, 5, 11, 6, 7, 8, 9, 10];

// As mesmas, com o texto do idioma: [{ id, p, r }]. A de trazer a obra de um arquivo é a primeira, só no idioma que tem a página
// dela (rotas.trazer).
export function perguntasDaInicial(t, codigo) {
    const lista = PERGUNTAS.map((n) => ({ id: n, p: t(`faq.q${n}`), r: t(`faq.a${n}`) }));
    return caminhoTrazer(codigo) ? [{ id: 'trazer', p: t('trazer.inicial.p'), r: t('trazer.inicial.r') }, ...lista] : lista;
}
