/* Proposta 3: a linha de hoje fica parada na tela e a obra corre por baixo dela com a rolagem. Só transform; sem biblioteca. */
(function(){
  var B=window.Base,$=B.$,h=document.documentElement,D=12,hoje=$('.hoje span')[0],linha=$('.hoje')[0],pistas=$('.pista'),fone=$('.pistas .fone')[0],s=B.rtl?-1:1;
  $('.faixa').forEach(function(f){var c=f.firstElementChild.cloneNode(true);c.className='cam feito';f.appendChild(c)});
  var zonas=$('[data-zona]');
  B.abas(pistas,function(i){B.tela(fone,pistas[i].dataset.tela,pistas[i].dataset.alt)});
  var L=h.lang,fmt;try{fmt=new Intl.DateTimeFormat(L==='ar-SA'?'ar-SA-u-ca-gregory-nu-latn':L,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}catch{fmt=null}
  var corre=$('[data-corre]').map(function(e){return{e:e,abre:e.dataset.corre==='abre',m:$('.mov',e),w:0,top:0,alt:0}}),W,H,X,alvo=scrollY,at=scrollY,liga=false,dAnt=-1;
  var topoAlt=64;function medir(){topoAlt=$('.topo')[0].offsetHeight;W=h.clientWidth;H=innerHeight;var r=linha.getBoundingClientRect();X=B.rtl?W-r.right:r.left;h.style.setProperty('--l',X+'px');corre.forEach(function(c){var q=c.e.getBoundingClientRect();c.top=q.top+scrollY;c.alt=q.height;c.w=$('svg',c.m[0])[0].getBoundingClientRect().width});pinta()}
  function pinta(){
    var max=Math.max(1,h.scrollHeight-H),p=Math.min(1,Math.max(0,at/max)),dia=Math.round(p*240);
    if(dia!==dAnt&&fmt){dAnt=dia;hoje.textContent=fmt.format(new Date(Date.UTC(2026,5,15+dia)))}
    /* a linha só existe onde há tempo passando: do alto ao pé da zona que está na tela */
    var a=0,b=0,qual=0;zonas.forEach(function(z,n){var r=z.getBoundingClientRect(),t=Math.max(topoAlt,r.top),e=Math.min(H,r.bottom);if(e-t>b-a){a=t;b=e;qual=n}});var ve=b-a>90;$('.hoje').forEach(function(l){l.style.opacity=ve&&!(l.classList.contains('dia')&&qual>(innerWidth>820?1:0))?1:0;/* a data não aparece onde cobriria texto ou tela */if(ve){l.style.top=a+'px';l.style.height=b-a+'px'}});
    corre.forEach(function(c){var y=c.top-at;if(y>H*1.2||y+c.alt<-H*.2)return;
      /* abertura: começa com um quinto da obra feita; nas outras, a obra anda enquanto a faixa atravessa a tela */
      var k=c.abre?.2+Math.min(1,Math.max(0,at/(H*.95)))*.4+(intro-1)*.2:.1+.72*Math.min(1,Math.max(0,(H-y)/(H+c.alt*.5)));
      var pos=X-k*c.w;pos=Math.min(0,Math.max(W-c.w,pos));if(c.w<W)pos=0;c.m.forEach(function(m){m.style.transform='translate3d('+pos*s+'px,0,0)'})});
  }
  var intro=B.parado?1:0,t0=0;
  function passo(t){if(!t0)t0=t;if(intro<1){intro=1-Math.pow(1-Math.min(1,(t-t0)/1800),4)}alvo=scrollY;at+=(alvo-at)*(B.parado?1:.16);if(Math.abs(alvo-at)<.3)at=alvo;pinta();if(at!==alvo||intro<.9999)requestAnimationFrame(passo);else liga=false}
  function acorda(){if(!liga){liga=true;requestAnimationFrame(passo)}}
  addEventListener('scroll',acorda,{passive:true});addEventListener('resize',medir);if('ResizeObserver'in window)new ResizeObserver(medir).observe(document.body);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(medir);
  medir();acorda();
  if(!B.parado)B.chegou($('.mes,.gp'),function(e){e.classList.add('vai')},.4);
})();
