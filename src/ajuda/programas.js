// Artigos dos programas do app (Primeiros passos e Desafio do assinante; gestao_obras, central-programas-ligados,
// pedido do Francis de 01/12/2026): o artigo de um programa só aparece quando aquele programa está ligado. Quem vê o
// artigo e não acha o programa no app acha que está errado.
//
// O publicador (gestao_obras, ferramentas/ajuda/src/publicacao.mjs) põe no item do índice o "requer" do artigo que
// pede checagem que esconde: programa_gratis_ligado ou programa_assinante_ligado. O site esconde pela lista, sem
// baixar o artigo: sem página pronta, fora do sitemap.xml, do llms.txt, da lista, dos assuntos, da busca e do endereço
// (quem abre o link vê "artigo não encontrado", com noindex). O app, o Max e a IA dos chamados seguem a mesma regra.
//
// Estado dos programas no site: o ligado/desligado fica em programas_config/{programa}, que só quem tem login lê (regras
// do Firestore); o site não tem leitura pública e segura dele. Até existir a cópia pública do estado (proposta na seção
// central-programas-ligados de gestao_obras/docs/PUBLICACAO_PENDENTE.md), o site trata todo programa como desligado:
// o artigo de programa nunca aparece aqui. Com a cópia pública aprovada, PROGRAMAS_LIGADOS_NO_SITE passa a vir dela
// (no build e no navegador) e o artigo do programa ligado volta no próximo build.

export const CHECAGENS_DE_PROGRAMA = Object.freeze({
    programa_gratis_ligado: 'gratis',
    programa_assinante_ligado: 'assinante',
});

// Os programas que o site sabe estarem ligados (nenhum: ver acima).
export const PROGRAMAS_LIGADOS_NO_SITE = Object.freeze([]);

// Os programas que o artigo (item do índice) pede ligados.
export function programasDoArtigo(item) {
    const requer = Array.isArray(item?.requer) ? item.requer : [];
    return [...new Set(requer.map((c) => CHECAGENS_DE_PROGRAMA[c]).filter(Boolean))];
}

export function visivelNoSite(item, ligados = PROGRAMAS_LIGADOS_NO_SITE) {
    return programasDoArtigo(item).every((p) => ligados.includes(p));
}

// O índice sem os artigos dos programas desligados (e com o total de cada assunto refeito; assunto que fica vazio
// sai). Nada a esconder: o mesmo objeto (a tela não redesenha à toa).
export function indiceDoSite(indice, ligados = PROGRAMAS_LIGADOS_NO_SITE) {
    if (!indice || !Array.isArray(indice.artigos)) return indice;
    const artigos = indice.artigos.filter((a) => visivelNoSite(a, ligados));
    if (artigos.length === indice.artigos.length) return indice;
    const porModulo = new Map();
    for (const a of artigos) porModulo.set(a.modulo, (porModulo.get(a.modulo) ?? 0) + 1);
    const modulos = (Array.isArray(indice.modulos) ? indice.modulos : [])
        .map((m) => ({ ...m, total: porModulo.get(m.id) ?? 0 }))
        .filter((m) => m.total > 0);
    return { ...indice, total: artigos.length, modulos, artigos };
}

// O que o build leu do Firestore (ferramentas/paginas/fontes.mjs, lerAjuda) sem os artigos dos programas desligados:
// nem página pronta, nem sitemap, nem llms.txt, nem índice do build.
export function ajudaDoSite(ajuda, ligados = PROGRAMAS_LIGADOS_NO_SITE) {
    const saida = { ...ajuda, indices: {}, artigos: {}, atualizados: {} };
    for (const [idioma, indice] of Object.entries(ajuda.indices ?? {})) {
        const escondidos = new Set((indice?.artigos ?? []).filter((a) => !visivelNoSite(a, ligados)).map((a) => a.id));
        saida.indices[idioma] = indiceDoSite(indice, ligados);
        const fora = (mapa) => new Map([...(mapa ?? new Map())].filter(([id]) => !escondidos.has(id)));
        if (ajuda.artigos?.[idioma]) saida.artigos[idioma] = fora(ajuda.artigos[idioma]);
        if (ajuda.atualizados?.[idioma]) saida.atualizados[idioma] = fora(ajuda.atualizados[idioma]);
    }
    return saida;
}
