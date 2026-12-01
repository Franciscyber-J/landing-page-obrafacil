// Artigos dos programas do app (Primeiros passos e Desafio do assinante; gestao_obras, central-programas-ligados).
//
// No app, no Max e na IA dos chamados, o artigo de um programa só aparece com o programa ligado (lá a pessoa está
// logada e o app sabe o estado). No site, decisão do Francis de 01/12/2026 (09h42, opção A): os dois artigos ficam
// sempre visíveis, com um aviso no alto ("ajuda.avisoPrograma") dizendo que o programa abre em períodos e que, se não
// aparecer no app, as inscrições estão fechadas. Assim o site não precisa ler o estado do programa (programas_config
// só é lido com login) e não gasta leitura nenhuma.
//
// O publicador (gestao_obras, ferramentas/ajuda/src/publicacao.mjs) põe no item do índice o "requer" do artigo; é por
// ele que o site sabe que o artigo é de programa.

export const CHECAGENS_DE_PROGRAMA = Object.freeze({
    programa_gratis_ligado: 'gratis',
    programa_assinante_ligado: 'assinante',
});

// Os programas que o artigo (item do índice ou artigo inteiro) cita no "requer".
export function programasDoArtigo(item) {
    const requer = Array.isArray(item?.requer) ? item.requer : [];
    return [...new Set(requer.map((c) => CHECAGENS_DE_PROGRAMA[c]).filter(Boolean))];
}

// Artigo de programa: mostra o aviso de que o programa abre em períodos.
export function ehArtigoDePrograma(...itens) {
    return itens.some((item) => programasDoArtigo(item).length > 0);
}
