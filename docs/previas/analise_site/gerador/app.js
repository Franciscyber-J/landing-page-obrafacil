(function(){
  var h=document.documentElement,$=function(s,p){return[].slice.call((p||document).querySelectorAll(s))};
  var parado=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  // tema
  $('[data-tema]').forEach(function(b){b.addEventListener('click',function(){var e=h.getAttribute('data-theme')==='dark'?'light':'dark';h.setAttribute('data-theme',e);try{localStorage.setItem('analise:tema',e)}catch{/* sem armazenamento: segue sem guardar */}})});
  // as quatro partes da obra: a lista e os números do desenho trocam a tela real e o contorno
  var abas=$('.parte'),marcas=$('.marca'),real=$('.realce'),fones=$('.cena .fone,.partes .fone'),atual=0;
  function ver(i,foco){
    if(foco)abas[i].focus();if(i===atual)return;atual=i;
    abas.forEach(function(a,k){a.setAttribute('aria-selected',k===i);a.tabIndex=k===i?0:-1});
    marcas.forEach(function(m,k){m.setAttribute('aria-current',k===i)});
    real.forEach(function(r,k){r.classList.toggle('on',k===i)});
    fones.forEach(function(fone,q){
      var base=fone.querySelector('img:not(.nova)'),n=fone.querySelector('.nova');if(n){base.src=n.src;n.remove()}
      var a=abas[i],im=new Image();im.className='nova';im.width=720;im.height=1515;im.alt='';if(!q)base.alt=a.dataset.alt;
      im.addEventListener('load',function(){if(atual!==i)return;if(parado||!fone.offsetWidth){base.src=im.src;return}
        fone.appendChild(im);im.addEventListener('animationend',function(){base.src=im.src;setTimeout(function(){im.remove()},60)})});
      im.src=a.dataset.tela;
    });
    var p=$('.prumo')[0];if(p&&!parado){p.classList.remove('b2');void p.getBoundingClientRect();$('.casa')[0].classList.remove('anima');p.classList.add('b2')}
  }
  abas.forEach(function(a,i){a.addEventListener('click',function(){ver(i)});a.addEventListener('keydown',function(e){
    var s=h.dir==='rtl'?-1:1,k=e.key,n=k==='ArrowRight'?i+s:k==='ArrowLeft'?i-s:k==='ArrowDown'?i+1:k==='ArrowUp'?i-1:k==='Home'?0:k==='End'?3:null;
    if(n===null)return;e.preventDefault();ver((n+4)%4,true)})});
  marcas.forEach(function(m,i){m.addEventListener('click',function(){ver(i)})});
  // mensal ou anual
  $('.per button').forEach(function(b,i){b.addEventListener('click',function(){$('.per button').forEach(function(x,k){x.setAttribute('aria-pressed',k===i)});$('[data-p]').forEach(function(e){e.hidden=e.dataset.p!==(i?'a':'m')})})});
  // menu do celular
  var m=$('.menu')[0],pn=$('.painel')[0];if(m){m.addEventListener('click',function(){pn.hidden=!pn.hidden;m.setAttribute('aria-expanded',!pn.hidden)});$('a',pn).forEach(function(a){a.addEventListener('click',function(){pn.hidden=true;m.setAttribute('aria-expanded',false)})})}
  // suporte: some enquanto a pessoa desce lendo, volta quando ela para ou sobe
  var s=$('.sup')[0],y0=scrollY,t;addEventListener('scroll',function(){var y=scrollY;s.classList.toggle('longe',y>y0+2&&y>200);y0=y;clearTimeout(t);t=setTimeout(function(){s.classList.remove('longe')},900)},{passive:true});
  // riscos que só acontecem uma vez, quando chegam à tela
  if(!parado&&'IntersectionObserver'in window){var o=new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting){e.target.classList.add('risca');o.unobserve(e.target)}})},{threshold:.35});$('.lote,.zoom').forEach(function(e){o.observe(e)})}
})();
