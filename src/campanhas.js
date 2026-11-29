// Para onde cada aparelho vai na página /black (Black Friday PRORROGADA, decisão do Francis de 29/11/2026, sem data
// para acabar: 50% no 1º mês do PRO mensal, só na primeira assinatura, só no Brasil). Link do botão dos fluxos
// "BLACK" do Instagram (Orbit). Sem React e sem navegador: os testes (campanhas.test.js) rodam no Node.
//
// - iPhone e iPad: o código de oferta BLACK50 da App Store (o BLACKFRIDAY50 da Apple vence em 01/12 e a Apple não
//   deixa mudar a data; o BLACK50 vale até 28/11/2027). O link já leva o código: a App Store mostra a oferta.
// - Android: a página do app no Google Play. A oferta "black-friday-2026" do Google aparece sozinha na tela de
//   pagamento do Google para quem nunca assinou.
// - Computador: o cadastro no app web já com o PRO mensal (assinarMensal, o mesmo do botão de preços do site). A
//   página de pagamento da Stripe do PRO mensal tem o campo "Adicionar código promocional" (allow_promotion_codes,
//   criarSessaoCheckout no gestao_obras) e a pessoa cola o BLACKFRIDAY50. A Stripe não deixa a sessão criada pelo
//   servidor vir com o código já escrito, e o ?promo= do cadastro do app leva a outro link de pagamento (produto
//   "Oferta Especial"), onde o BLACKFRIDAY50 não vale (o cupom é só do produto do PRO mensal): por isso a página
//   mostra o código com o botão de copiar, e o computador não é levado sozinho (ele perderia o código de vista).
import { ID_GOOGLE_PLAY, APP_STORE_ID, assinarMensal } from './links.js';

export const BLACK = {
    codigo: 'pt-BR',
    codigoApple: 'BLACK50',
    codigoStripe: 'BLACKFRIDAY50',
    ios: `https://apps.apple.com/redeem?ctx=offercodes&id=${APP_STORE_ID}&code=BLACK50`,
    android: `https://play.google.com/store/apps/details?id=${ID_GOOGLE_PLAY}`,
    computador: assinarMensal('pt-BR'),
};

// Aparelhos que vão sozinhos para a loja (tipo de src/comecar.js: 'ios' | 'android' | 'outro').
export function destinoAutomatico(tipo) {
    if (tipo === 'ios') return BLACK.ios;
    if (tipo === 'android') return BLACK.android;
    return null;
}
