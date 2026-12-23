/* Comum às três propostas: tema, menu do celular, mensal/anual, suporte. */
(function(){
  var h=document.documentElement,B=window.Base={};
  var $=B.$=function(s,p){return[].slice.call((p||document).querySelectorAll(s))};
  B.parado=(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)||/[?&]parado/.test(location.search);
  if(B.parado)h.classList.add('parado');h.classList.add('js');
  B.rtl=h.dir==='rtl';
  $('[data-tema]').forEach(function(b){b.addEventListener('click',function(){var e=h.getAttribute('data-theme')==='dark'?'light':'dark';h.setAttribute('data-theme',e);try{localStorage.setItem('analise:tema',e)}catch{/* sem armazenamento */}if(B.tema)B.tema(e)})});
  $('.per button').forEach(function(b,i){b.addEventListener('click',function(){$('.per button').forEach(function(x,k){x.setAttribute('aria-pressed',k===i)});$('[data-p]').forEach(function(e){e.hidden=e.dataset.p!==(i?'a':'m')})})});
  var m=$('.menu')[0],pn=$('.painel')[0];if(m){m.addEventListener('click',function(){pn.hidden=!pn.hidden;m.setAttribute('aria-expanded',!pn.hidden)});$('a',pn).forEach(function(a){a.addEventListener('click',function(){pn.hidden=true;m.setAttribute('aria-expanded',false)})})}
  var s=$('.sup')[0],y0=scrollY,t;if(s)addEventListener('scroll',function(){var y=scrollY;s.classList.toggle('longe',y>y0+2&&y>200);y0=y;clearTimeout(t);t=setTimeout(function(){s.classList.remove('longe')},900)},{passive:true});
  /* abas: uma lista de botões; ao escolher chama fn(i). Setas seguem a direção da escrita. */
  B.abas=function(l,fn){var at=0;function ver(i,f){l.forEach(function(a,k){a.setAttribute('aria-selected',k===i);a.tabIndex=k===i?0:-1});if(f)l[i].focus();if(i!==at){var de=at;at=i;fn(i,de)}}
    l.forEach(function(a,i){a.addEventListener('click',function(){ver(i);if(B.tocou)B.tocou()});a.addEventListener('keydown',function(e){var d=B.rtl?-1:1,k=e.key,n=k==='ArrowRight'?i+d:k==='ArrowLeft'?i-d:k==='ArrowDown'?i+1:k==='ArrowUp'?i-1:k==='Home'?0:k==='End'?l.length-1:null;if(n===null)return;e.preventDefault();ver((n+l.length)%l.length,true);if(B.tocou)B.tocou()})});return ver};
  /* troca a tela de um celular com máscara de cima para baixo */
  B.tela=function(fone,src,alt){var b=fone.querySelector('img:not(.nova)'),n=fone.querySelector('.nova');if(n){b.src=n.src;n.remove()}if(alt!==undefined)b.alt=alt;var im=new Image();im.className='nova';im.width=720;im.height=1515;im.alt='';fone.dataset.quer=src;
    im.addEventListener('load',function(){if(fone.dataset.quer!==src)return;if(B.parado||!fone.offsetWidth){b.src=im.src;return}fone.appendChild(im);im.addEventListener('animationend',function(){b.src=im.src;setTimeout(function(){im.remove()},60)})});im.src=src};
  /* avisa uma vez quando chega à tela */
  B.chegou=function(els,fn,lim){if(B.parado||!('IntersectionObserver'in window)){els.forEach(fn);return}var o=new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting){o.unobserve(e.target);fn(e.target)}})},{threshold:lim||.35});els.forEach(function(e){o.observe(e)})};
})();
