(function(){
  var h=document.documentElement,q=function(s){return[].slice.call(document.querySelectorAll(s))},$=function(i){return document.getElementById(i)};
  // partes da análise pelo endereço (#motivos...), sempre com volta ao menu
  function rota(){var id=(location.hash||'#menu').slice(1),v=q('[data-vista]'),achou=v.some(function(e){return e.id===id});if(!achou)id='menu';v.forEach(function(e){e.hidden=e.id!==id});window.scrollTo(0,0)}
  window.addEventListener('hashchange',rota);
  q('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var d=a.getAttribute('href');try{if(location.hash===d)rota();else location.hash=d}catch{/* sem armazenamento: segue sem guardar */}setTimeout(function(){if($(d.slice(1)).hidden){q('[data-vista]').forEach(function(v){v.hidden='#'+v.id!==d});window.scrollTo(0,0)}},60)})});
  rota();
  $('tema').addEventListener('click',function(){var n=h.getAttribute('data-theme')==='dark'?'light':'dark';h.setAttribute('data-theme',n);try{localStorage.setItem('analise:tema',n)}catch{/* sem armazenamento: segue sem guardar */}});
  // computador ou celular, claro ou escuro
  var ap='pc',te='claro';function par(){q('.par').forEach(function(p){p.hidden=p.dataset.a!==ap||p.dataset.t!==te});q('[data-ap]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.ap===ap)});q('[data-te]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.te===te)})}
  q('[data-ap]').forEach(function(b){b.addEventListener('click',function(){ap=b.dataset.ap;par()})});q('[data-te]').forEach(function(b){b.addEventListener('click',function(){te=b.dataset.te;par()})});
  if(window.innerWidth<700){ap='cel';par()}
  // ampliar
  var z=$('z'),im=$('zi'),cx=document.querySelector('.zc'),bz=$('zz'),bt=$('zt'),at='';
  function por(n){at=n;im.src='img/'+n+'.webp';cx.classList.toggle('cel',/-cel/.test(n));cx.classList.remove('g');bz.textContent='Aproximar';var par=/-(antes|depois)-/.test(n);bt.hidden=!par;bt.textContent=/-antes-/.test(n)?'Ver a proposta':'Ver como é hoje';cx.scrollTop=0}
  function apro(){var g=cx.classList.toggle('g');bz.textContent=g?'Afastar':'Aproximar'}
  q('.foto').forEach(function(b){b.addEventListener('click',function(){im.alt=b.querySelector('img').alt;por(b.dataset.z);if(z.showModal)z.showModal();else z.setAttribute('open','')})});
  bt.addEventListener('click',function(){por(/-antes-/.test(at)?at.replace('-antes-','-depois-'):at.replace('-depois-','-antes-'))});
  bz.addEventListener('click',apro);im.addEventListener('click',apro);$('zf').addEventListener('click',function(){z.close?z.close():z.removeAttribute('open')});
})();
