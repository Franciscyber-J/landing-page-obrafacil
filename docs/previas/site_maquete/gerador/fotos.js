/* global THREE */
/* As imagens prontas da maquete (reserva/*.webp): a mesma cena.js, a mesma luz, em estados que não precisam de
   movimento: as vinhetas dos recursos, os três planos, os papéis e o lote. Só roda no gerador (gerador/fotos.cjs). */
(function(){
  'use strict';
  var M=window.Maquete,folha=M.folha,pessoa=M.pessoa,outros=M.outros,outro=M.outro;
  /* os papéis: a mesma figura, cada um com o que usa, numa laje fina que continua de um para o outro */
  function papel(n,gente){outro(n,[folha([[-6,-.5],[6,-.5],[6,1.15],[-6,1.15]],-.12,.12)].concat(gente))}
  papel('g0',[pessoa({traz:'prancheta',e:'segura',d:'segura'},0,0,0,.25,1)]);
  papel('g1',[pessoa({capacete:'branco',e:'solto',d:'aponta',traz:'rolo'},-.12,0,0,.1,1)]);
  papel('g2',[pessoa({capacete:'laranja'},-.52,0,.02,.3,1),pessoa({capacete:'laranja',d:'segura',e:'segura'},.02,0,.14,.1,1),pessoa({capacete:'laranja'},.56,0,-.02,-.15,1)]);
  papel('g3',[pessoa({traz:'celular',d:'segura'},0,0,0,.25,1)]);
  /* os estados que são só imagem; os outros são os da cena.js */
  var EST={lote:{yaw:-30,A:0,gr:1,fan:1,alt:16.4,lar:20.6,cy:4.6}};
  ['g0','g1','g2','g3'].forEach(function(n){EST[n]={outro:n,yaw:0,pi:15,alt:2.2,lar:.1,cy:.83}});
  function de(n){return n==='fim'?M.doFim(1):n==='camadas'?M.estado(n,{E:1}):M.estado(n,EST[n])}
  /* giro: graus a mais no ângulo de leitura (para conferir a volta inteira) */
  window.foto=function(n,w,h,dpr,giro,p){var e=p===undefined?de(n):M.doFim(p);M.tema();e.yaw+=giro||0;if(/^g/.test(n))e.lar=e.alt*w/h;
    M.montar(e,0,e.outro||n==='fim'?null:prontas[n]||(prontas[n]=M.arrumada(e)));M.enquadrar(w,h,e);M.traco(w,dpr);
    M.R.setPixelRatio(dpr);M.R.setSize(w,h,false);M.R.setScissorTest(false);M.R.setViewport(0,0,w,h);M.R.shadowMap.needsUpdate=true;M.R.render(M.cena,M.cam);return M.R.domElement.toDataURL('image/png')};
  var prontas={};
  /* o quadro em que a maquete cabe inteira em qualquer ângulo da volta */
  window.limites=function(n){var pts=[],v=new THREE.Vector3(),m=new THREE.Matrix4();
    (n==='fim'?[.05,.15,.25,.3,.35,.4,.45,.5,.55,.6,.65,1].map(M.doFim):[de(n)]).forEach(function(e){M.montar(e,0,null);M.grupo.rotation.y=0;M.grupo.position.set(0,0,0);M.grupo.updateMatrixWorld(true);
      M.grupo.traverse(function(o){for(var x=o;x;x=x.parent)if(!x.visible)return;if(!o.geometry||o.contato)return;var g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();var b=g.boundingBox,q=o.isInstancedMesh?o.count:1;
        for(var i=0;i<q;i++){if(o.isInstancedMesh){o.getMatrixAt(i,m);if(m.getMaxScaleOnAxis()<.02)continue;m.premultiply(o.matrixWorld)}else m.copy(o.matrixWorld);
          for(var k=0;k<8;k++){v.set(k&1?b.max.x:b.min.x,k&2?b.max.y:b.min.y,k&4?b.max.z:b.min.z).applyMatrix4(m);pts.push([v.x,v.y,v.z])}}})});
    var s=n==='fim'?M.doFim(0):de(n),pi=s.pi*Math.PI/180,X=0,a=1e9,b=-1e9;for(var t=0;t<360;t+=4){var c=Math.cos(t*Math.PI/180),z=Math.sin(t*Math.PI/180);pts.forEach(function(p){X=Math.max(X,Math.abs(p[0]*c+p[2]*z));var y=p[1]*Math.cos(pi)-(p[2]*c-p[0]*z)*Math.sin(pi);a=Math.min(a,y);b=Math.max(b,y)})}
    return{lar:+(2*X*1.025).toFixed(1),alt:+((b-a)*1.03).toFixed(1),cy:+((a+b)/2/Math.cos(pi)).toFixed(2)}};
})();
