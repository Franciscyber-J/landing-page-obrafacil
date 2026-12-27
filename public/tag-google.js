// Tag do Google (Google Ads e Google Analytics 4): NADA do Google é baixado antes de a pessoa aceitar no aviso de cookies
// do site (decisão do Francis, 23/12/2026, 07h12). Sem aceite não há tag, nem em modo sem cookie: a página não faz pedido
// nenhum ao Google para medir. A escolha fica no navegador ("obrafacil:cookies", src/legal/cookies.js).
//   - aceitou: a tag é baixada na hora e nas próximas visitas;
//   - retirou o aceite (link "Cookies" do rodapé): os cookies de medição são apagados e a página abre de novo sem a tag.
// Arquivo separado (e não um <script> dentro do index.html) para a política de segurança do site poder proibir scripts
// embutidos. Quem liga e desliga é window.obrafacilMedicao, chamado pelo aviso.
(function () {
  var MEDICAO_ADS = 'AW-18200904302';
  // Google Analytics 4: propriedade "ObraFácil" (conta ExpertBR), fluxo "Site ObraFácil" (criada em 22/11/2026).
  // Vazio = o Analytics não é carregado. A Política de Privacidade 2.0 já cita o Analytics.
  var MEDICAO_GA4 = 'G-LQGBJYEWS7';
  // Para o Google Ads contar como conversão, criar no Ads uma conversão do tipo "site" com o nome "Clique para
  // começar grátis" (é um clique de intenção, não o cadastro feito), contagem "Uma", e colar abaixo o rótulo dela
  // (a parte depois da barra em "AW-18200904302/xxxxxxxx"). Vazio = só o evento, sem conversão.
  var ROTULO_CONVERSAO_CADASTRO = '';
  var ROTULO_CONVERSAO_ASSINATURA = '';
  var ligada = false;
  var conversoesEnviadas = {};

  function gtag() { window.dataLayer.push(arguments); }

  function ligar() {
    if (ligada) return;
    ligada = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag('consent', 'default', {
      ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted',
    });
    gtag('js', new Date());
    gtag('config', MEDICAO_ADS);
    if (MEDICAO_GA4) gtag('config', MEDICAO_GA4);
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEDICAO_ADS;
    document.head.appendChild(tag);
  }

  // Cookies e guardados que a tag do Google deixa neste endereço (_ga, _ga_XXXX, _gid, _gat, _gcl_au, _gcl_aw...).
  function apagarCookies() {
    var partes = window.location.hostname.split('.');
    var dominios = [''];
    for (var i = 0; i < partes.length - 1; i += 1) dominios.push('.' + partes.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var nome = c.split('=')[0].trim();
      if (!/^_(ga|gid|gat|gcl|gac)/.test(nome)) return;
      dominios.forEach(function (d) {
        document.cookie = nome + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
    try {
      Object.keys(window.localStorage).forEach(function (k) { if (/^_(ga|gcl)/.test(k)) window.localStorage.removeItem(k); });
    } catch { /* sem permissão para guardar: não há o que apagar */ }
  }

  // Devolve true quando a tag já tinha sido baixada nesta página: ela só sai de verdade com a página aberta de novo.
  function desligar() {
    if (ligada) gtag('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
    if (MEDICAO_GA4) window['ga-disable-' + MEDICAO_GA4] = true;
    apagarCookies();
    return ligada;
  }

  function aceiteDoTextoErrado() {
    if (/^(pt|en|es)\b/i.test(document.documentElement.lang || 'pt')) return false;
    var versao = '';
    try { versao = (JSON.parse(window.localStorage.getItem('obrafacil:aceite')) || {}).versao || ''; } catch { versao = ''; }
    return versao < '2026-12-27';
  }

  window.obrafacilMedicao = { ligar: ligar, desligar: desligar };

  var escolha = null;
  try { escolha = window.localStorage.getItem('obrafacil:cookies'); } catch { escolha = null; }
  // De 23 a 27/12/2026 o aviso dizia, em 21 idiomas, que o site só usava cookies essenciais (decisão do Francis,
  // 27/12/2026, 19h49: pedir de novo). Quem aceitou naquele texto, ou antes de haver registro do aceite, volta a "sem
  // escolha": nada do Google é ligado, os cookies de medição saem e o aviso abre de novo, com o texto certo. Português,
  // inglês e espanhol sempre tiveram o texto certo, e a recusa continua valendo em todos.
  if (escolha === 'aceito' && aceiteDoTextoErrado()) {
    try { window.localStorage.removeItem('obrafacil:cookies'); } catch { /* sem permissão para guardar: não havia escolha */ }
    escolha = null;
  }
  if (escolha === 'aceito') ligar();
  else if (/(^|;\s*)_(ga|gid|gat|gcl|gac)/.test(document.cookie)) apagarCookies();

  // Cliques que contam como conversão: todo link com data-conversao (src/comecar.js e os botões das lojas e do PRO). Só
  // com a tag ligada. Vão como eventos para o Google Ads e para o Analytics:
  // - "comecar_gratis" (cadastro no navegador ou loja aberta pelo botão; parâmetro "destino");
  // - "assinar_pro" (parâmetro "plano": mensal ou anual).
  document.addEventListener('click', function (evento) {
    var alvo = evento.target && evento.target.closest ? evento.target.closest('[data-conversao]') : null;
    if (!alvo || !ligada) return;
    var tipo = alvo.getAttribute('data-conversao');
    var assinatura = tipo.indexOf('assinar_') === 0;
    gtag('event', assinatura ? 'assinar_pro' : 'comecar_gratis', assinatura
      ? { plano: tipo.slice(8), transport_type: 'beacon' }
      : { destino: tipo, transport_type: 'beacon' });
    // A conversão do Ads conta uma vez por página aberta (dois toques ou loja + cadastro não viram duas).
    var rotulo = assinatura ? ROTULO_CONVERSAO_ASSINATURA : ROTULO_CONVERSAO_CADASTRO;
    if (rotulo && !conversoesEnviadas[rotulo]) {
      conversoesEnviadas[rotulo] = true;
      gtag('event', 'conversion', { send_to: MEDICAO_ADS + '/' + rotulo, transport_type: 'beacon' });
    }
  }, true);
})();
