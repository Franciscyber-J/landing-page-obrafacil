/* Tema, menu, idiomas, seletor com a lente, mensal ou anual, cookies e atendimento da prévia. */
(function(){
  var h=document.documentElement,B=window.Base={};
  var $=B.$=function(s,p){return[].slice.call((p||document).querySelectorAll(s))};
  var guarda=function(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
  B.parado=(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)||/[?&]parado/.test(location.search);
  if(B.parado)h.classList.add('parado');h.classList.add('js');B.rtl=h.dir==='rtl';
  $('[data-tema]').forEach(function(b){b.addEventListener('click',function(){var e=h.getAttribute('data-theme')==='dark'?'light':'dark';h.setAttribute('data-theme',e);guarda('previa:tema',e);if(B.tema)B.tema(e)})});
  /* o aparelho de quem abre (a regra de src/ajuda/moldura.js): iPhone, iPad e Mac com a pílula; o resto com o furo */
  function moldura(v){h.dataset.moldura=v}moldura(/android/i.test(navigator.userAgent)?'furo':/iphone|ipad|ipod|macintosh/i.test(navigator.userAgent)?'pilula':'furo');
  /* só na prévia: ver os três aparelhos em qualquer tela */
  function verComo(v){h.dataset.ver=v;if(v!=='computador')moldura(v==='iphone'?'pilula':'furo')}
  (function(){var v=innerWidth>=1024?'computador':h.dataset.moldura==='pilula'?'iphone':'android',b=$('[data-como='+v+']')[0];if(b)b.setAttribute('aria-pressed',true)})();
  /* os papéis: o aparelho abre numa janela de verdade (Esc, foco preso e devolvido são do navegador) */
  $('[data-janela]').forEach(function(b){b.addEventListener('click',function(){var j=document.getElementById(b.dataset.janela);j.showModal();j.scrollTop=0})});
  $('dialog').forEach(function(j){j.addEventListener('click',function(e){if(e.target===j||e.target.closest('[data-fecha-janela]'))j.close()})});
  /* os planos no celular: a faixa rola sozinha com o dedo; setas e pontos só pedem o cartão */
  $('.planos').forEach(function(f){var P=$('.pl',f),caixa=f.nextElementSibling,S=$('[data-passo]',caixa),O=$('[data-ir]',caixa),i=-1,larg=0;
    function passa(){return f.scrollWidth>f.clientWidth+4}
    function meio(e){var a=e.getBoundingClientRect(),b=f.getBoundingClientRect();return a.left+a.width/2-b.left-b.width/2}
    function marca(){if(!passa())return;var m=0;P.forEach(function(p,k){if(Math.abs(meio(p))<Math.abs(meio(P[m])))m=k});if(m===i)return;i=m;O.forEach(function(o,k){o.setAttribute('aria-current',k===m)});S[0].disabled=m===0;S[1].disabled=m===P.length-1}
    function ir(k,ja){f.scrollTo({left:f.scrollLeft+meio(P[k]),behavior:ja||B.parado?'instant':'smooth'})}
    function comeca(){if(f.clientWidth===larg)return;larg=f.clientWidth;if(passa()){i=-1;ir(P.length-1,true);marca()}}
    S.forEach(function(s){s.addEventListener('click',function(){ir(Math.max(0,Math.min(P.length-1,i+ +s.dataset.passo)))})});O.forEach(function(o){o.addEventListener('click',function(){ir(+o.dataset.ir)})});
    var q=0;f.addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(function(){q=0;marca()})},{passive:true});comeca();addEventListener('resize',comeca)});
  /* a lente: mede a opção marcada e corre até ela */
  function lente(s){var b=$('button[aria-pressed=true]',s)[0];if(!b||!b.offsetWidth)return;s.style.setProperty('--lx',b.offsetLeft+'px');s.style.setProperty('--lw',b.offsetWidth+'px')}
  function lentes(){$('.seg').forEach(lente)}
  lentes();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){lentes();setTimeout(function(){$('.seg').forEach(function(s){s.classList.add('pronto')})},60)});addEventListener('resize',lentes);
  $('.seg').forEach(function(s){$('button',s).forEach(function(b){b.addEventListener('click',function(){$('button',s).forEach(function(x){x.setAttribute('aria-pressed',x===b)});lente(s);if(s.classList.contains('per')){var a=$('button',s).indexOf(b);$('[data-p]').forEach(function(e){e.hidden=e.dataset.p!==(a?'a':'m')})}
    if(b.dataset.como)verComo(b.dataset.como);
    var p=b.dataset.ver;if(p){var k=['todos','gestor','equipe','cliente'].indexOf(p);$('[data-perfil]').forEach(function(e){e.hidden=e.dataset.perfil!==p});$('.assuntos a').forEach(function(a){a.classList.toggle('fora',!+a.dataset.q.split(',')[k])})}})})});
  /* menu do celular e idiomas: um de cada vez; Esc, tocar fora ou escolher fecha, e o foco volta para o botão */
  var aberto=null,dono=null;
  function fechar(volta){if(!aberto)return;aberto.hidden=true;$('[aria-controls="'+aberto.id+'"]').forEach(function(b){b.setAttribute('aria-expanded',false)});aberto=null;if(volta&&dono)dono.focus();dono=null}
  $('[data-abre]').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();var j=document.getElementById(b.dataset.abre),era=aberto===j;fechar();if(era)return;j.hidden=false;aberto=j;dono=b;$('[aria-controls="'+j.id+'"]').forEach(function(x){x.setAttribute('aria-expanded',true)});if(j.id==='idiomas'){$('.so-site',j)[0].hidden=true;var l=$('.linguas',j)[0],a=$('[aria-current]',l)[0];if(a)l.scrollTop=a.offsetTop-l.offsetTop-(l.clientHeight-a.offsetHeight)/2}})});
  $('[data-fecha]').forEach(function(b){b.addEventListener('click',function(){if(aberto&&aberto.contains(b))fechar(true);else if(max&&max.contains(b))conversa(false)})});
  addEventListener('keydown',function(e){if(e.key==='Escape'){if(max&&!max.hidden)conversa(false);fechar(true)}});
  document.addEventListener('click',function(e){if(aberto&&!aberto.contains(e.target))fechar()});$('.painel a').forEach(function(a){a.addEventListener('click',function(){fechar()})});
  $('[data-so-no-site]').forEach(function(b){b.addEventListener('click',function(){var p=$('.so-site',b.closest('.janela'))[0];if(p)p.hidden=false})});
  /* atendimento: a conversa com o Max abre no próprio site */
  var max=document.getElementById('max'),quem=null;function conversa(v){if(!max)return;max.hidden=!v;$('.sup:not(.solta)').forEach(function(s){s.hidden=v});if(v)$('textarea',max)[0].focus();else if(quem)quem.focus()}
  $('[data-max]').forEach(function(b){b.addEventListener('click',function(){quem=b;conversa(true)})});
  /* cookies: aparece na primeira visita e pelo rodapé */
  var ck=document.getElementById('cookies');function cookies(v){ck.hidden=!v;if(v)h.dataset.cookies='aberto';else delete h.dataset.cookies}
  if(!guarda('previa:cookies')&&!/[?&](teste|semcookies)/.test(location.search))setTimeout(function(){cookies(true)},1400);$('#cookies [data-cookies]').forEach(function(b){b.addEventListener('click',function(){guarda('previa:cookies','sim');cookies(false)})});$('[data-abre-cookies]').forEach(function(b){b.addEventListener('click',function(){cookies(true)})});
  var s=$('.sup:not(.solta)')[0],y0=scrollY,t;if(s)addEventListener('scroll',function(){var y=scrollY;s.classList.toggle('longe',y>y0+2&&y>200);y0=y;clearTimeout(t);t=setTimeout(function(){s.classList.remove('longe')},900)},{passive:true});
  $('a[href="#"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault()})});
})();
