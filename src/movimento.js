// Movimento do site. Regra única: tudo que se mexe passa por COM_MOVIMENTO (a maquete, o carrossel dos planos) ou pelo CSS
// de src/index.css, que para as transições. Quem pede "menos movimento" no sistema vê o site parado e completo.
// Nada começa escondido à espera de uma animação: sem JavaScript a página é a mesma. O que conta uma história começa quando a
// pessoa chega nele e para fora da tela (src/useAVista.js). Só transform e opacity.
export const COM_MOVIMENTO = '(prefers-reduced-motion: no-preference)';
