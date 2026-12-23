// O que precisa estar decidido antes de a página aparecer (sem piscar): o tema, a moldura dos aparelhos e a maquete.
// Tema claro ou escuro: a escolha da pessoa no menu
// ("obrafacil:tema") ou, sem escolha, o tema do aparelho. Arquivo separado para a política de
// segurança do site poder proibir scripts embutidos.
(function () {
  var escolha = null;
  try { escolha = window.localStorage.getItem('obrafacil:tema'); } catch { escolha = null; }
  if (escolha !== 'claro' && escolha !== 'escuro') {
    escolha = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  }
  var raiz = document.documentElement;
  raiz.setAttribute('data-theme', escolha === 'escuro' ? 'dark' : 'light');

  // A moldura dos aparelhos do site: a pílula no iPhone, no iPad e no Mac; o furo nos outros. A mesma regra de
  // src/ajuda/moldura.js (o teste moldura.test.js confere as duas).
  var agente = String(window.navigator.userAgent || '');
  raiz.setAttribute('data-moldura', !/android/i.test(agente) && /iphone|ipad|ipod|macintosh/i.test(agente) ? 'pilula' : 'furo');

  // A maquete viva (src/components/maquete): com ela a caminho, a imagem pronta espera escondida, para o prédio não
  // aparecer pronto e recomeçar do zero. Sem script, sem WebGL ou com "menos movimento", fica a imagem. Se a maquete não
  // chegar em 6 segundos (rede ruim), a imagem aparece.
  var parado = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!parado && window.WebGLRenderingContext && window.IntersectionObserver) {
    raiz.setAttribute('data-maquete', 'esperando');
    window.setTimeout(function () { if (raiz.getAttribute('data-maquete') === 'esperando') raiz.removeAttribute('data-maquete'); }, 6000);
  }
})();
