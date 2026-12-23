/* Proposta 1: a linha de prumo atravessa o desenho e, por onde passa, a mesma obra muda de sistema construtivo. */
(function(){
  var B=window.Base,$=B.$,svg=$('.cena-svg')[0],obras=$('.obra'),linha=$('.corte')[0],e=$('#ce rect')[0],s=$('#cs rect')[0],fones=$('.cena .fone,.partes .fone'),abas=$('.parte'),anim=0;
  var A=-60,Z=1010;
  function fim(i){obras.forEach(function(o,k){o.style.display=k===i?'':'none';o.removeAttribute('clip-path')});linha.style.display='none'}
  function trocar(i,de){
    fones.forEach(function(f,q){B.tela(f,abas[i].dataset.tela,q?undefined:abas[i].dataset.alt)});
    cancelAnimationFrame(anim);fim(de);if(B.parado){fim(i);return}
    var nova=obras[i],velha=obras[de],t0=0,dir=i>de?1:-1;nova.style.display='';nova.setAttribute('clip-path','url(#ce)');velha.setAttribute('clip-path','url(#cs)');linha.style.display='';
    (function passo(t){if(!t0)t0=t||performance.now();var k=Math.min(1,((t||t0)-t0)/1500),q=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,x=dir>0?A+(Z-A)*q:Z-(Z-A)*q;
      if(dir>0){e.setAttribute('x',-1240);e.setAttribute('width',x+1240);s.setAttribute('x',x);s.setAttribute('width',2500)}else{s.setAttribute('x',-1240);s.setAttribute('width',x+1240);e.setAttribute('x',x);e.setAttribute('width',2500)}
      var v=Math.sin(k*Math.PI)*-9*dir;linha.setAttribute('transform','translate('+x+' 0) rotate('+v*.35+' 0 40)');
      if(k<1)anim=requestAnimationFrame(passo);else fim(i)})();
  }
  var ver=B.abas(abas,trocar);
  /* passa sozinha pelos quatro sistemas uma vez, só com o desenho à vista; para no primeiro toque */
  var vez=0,vivo=!B.parado,vista=true;B.tocou=function(){vivo=false};
  if('IntersectionObserver'in window)new IntersectionObserver(function(l){vista=l[0].isIntersecting},{threshold:.4}).observe(svg);
  if(vivo){var id=setInterval(function(){if(!vivo){clearInterval(id);return}if(!vista||document.hidden)return;vez++;ver(vez%4);if(vez===4)clearInterval(id)},4200)}
  B.chegou($('.lote,.zoom'),function(x){x.classList.add('risca')});
})();
