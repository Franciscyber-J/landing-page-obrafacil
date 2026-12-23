// A imagem que aparece quando alguém manda um link do site (Open Graph e Twitter): uma por idioma, com a tela do app
// naquele idioma. Gerada por ferramentas/compartilhar/gerar.mjs.
export const LARGURA_DO_CARTAO = 1200;
export const ALTURA_DO_CARTAO = 630;

export function imagemDoLink(codigo) {
    return `/compartilhar/${codigo}.jpg`;
}
