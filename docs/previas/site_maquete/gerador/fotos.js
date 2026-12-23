/* global THREE */
/* As imagens prontas da maquete (reserva/*.webp): a mesma cena.js, a mesma luz, em estados que não precisam de
   movimento: as vinhetas dos recursos, os três planos, os papéis e o lote. Só roda no gerador (gerador/fotos.cjs). */
(function(){
  'use strict';
  var M=window.Maquete,HA=1.62;var P=new THREE.Vector3(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),M4=new THREE.Matrix4(),C=new THREE.Color();
  var itP=M.itP,folha=M.folha,arvore=M.arvore,pessoa=M.pessoa;
  function volumes(tipo){var L=[];function cx(cor,x,y,z,w,h,d,o){L.push(Object.assign({cam:0,cor:cor,x:x,y:y,z:z,w:w,h:h,d:d,ordem:L.length},o||{}))}
    function bloco(x,z,nx,nz,n,vv,hh){for(var a=0;a<n;a++){cx('laje',x,a*hh+hh-.04,z,nx*vv+.16,.08,nz*vv+.16);cx('interno',x,a*hh+hh/2,z,nx*vv-.2,hh-.08,nz*vv-.2);for(var i=0;i<nx;i++){[1,-1].forEach(function(s){cx('vidro',x+(i-(nx-1)/2)*vv,a*hh+hh*.52,z+s*(nz*vv/2-.08),vv*.66,hh*.56,.06,{luz:(i*7+a*3+nx)%3?1:0})})}for(var k=0;k<nz;k++){[1,-1].forEach(function(s){cx('vidro',x+s*(nx*vv/2-.08),a*hh+hh*.52,z+(k-(nz-1)/2)*vv,.06,hh*.56,vv*.66,{luz:(k*5+a)%2})})}}cx('parede',x,n*hh+.06,z,nx*vv+.16,.12,nz*vv+.16)}
    if(tipo==='pequeno'){bloco(0,0,2,2,1,1.5,1.35);cx('laje',2.2,.04,.6,1.5,.08,2);cx('laje',2.2,1.35,.6,1.5,.08,2);cx('pilar',2.85,.68,1.5,.09,1.3,.09);cx('pilar',2.85,.68,-.3,.09,1.3,.09);return L}
    /* vários: torre, lâmina, galpão, pavilhão, escalonado, ponte */
    bloco(-3.6,-1.6,2,2,8,.95,.72);bloco(.3,-2.6,5,2,4,.9,.78);bloco(4.7,-1.2,2,3,6,.95,.74);bloco(-3.4,2.6,3,2,2,1,.85);bloco(3.6,3.3,2,2,1,1.3,1.1);
    cx('interno',.3,.75,1.9,3.4,1.5,2.6);for(var i=0;i<4;i++)cx('parede',-.97+i*.85,1.62,1.9,.8,.24,2.7,{rz:.16});for(i=0;i<3;i++)cx('vidro',-.8+i*1.1,.6,3.21,.8,1,.06,{luz:1});
    return L}

  /* ---------- lista de materiais: cada tipo de peça deitado e arrumado no chão ---------- */
  (function(){var de=function(tp){return itP.filter(function(o){return o.tipo===tp})};
    de('pilar').forEach(function(o,i){o.k=[-10.3+(i%33)*.32,.12,-6.5+Math.floor(i/33)*1.8,1.5708,0]});
    de('par').forEach(function(o,i){var l=[[-9.2,-2.1],[-7,-2.1],[-3.9,-2.1]][i%3];o.k=[l[0],.06+Math.floor(i/3)*.12,l[1],1.5708,o.w<o.d?1.5708:0]});
    de('deg').forEach(function(o,i){o.k=[-1.6+(i%3)*.28,.08+Math.floor(i/3)*.14,-2.3,0,0]});
    de('laje').forEach(function(o,i){o.k=[5.7+i*.12,.1+i*.3,-4+i*.12,0,0]});de('cob').forEach(function(o,i){o.k=[4.2+(i%4)*1.1,1.5+i*.09,-3.4+(i%3)*.5,0,0]});
    de('tubo').forEach(function(o,i){o.k=[-10.3+(i%4)*.2+(o.h>1?0:3.4+Math.floor(i/8)*1.2),.08+(o.h>1?Math.floor(i/4)*.12:(i%8)*.05),o.h>1?-2.1+3.1:.45+(i%8)*.17-.35,o.h>1?1.5708:0,0]});
    var ps={};itP.forEach(function(o){if(o.tipo==='fach')(ps[o.pid]=ps[o.pid]||[]).push(o)});
    Object.keys(ps).forEach(function(k,i){var cp=ps[k],bx=-9.3+(i%10)*2.07,bz=2.55+Math.floor(i/10)*1.62;cp.forEach(function(o){var u=o.nx?1:0,ref=cp.reduce(function(s,z){return s+(u?z.z:z.x)},0)/cp.length,du=(u?o.z:o.x)-ref;o.k=[bx+du,.08,bz+(HA/2-(o.y-Math.floor(o.an)*HA)),1.5708,u?1.5708:0]})})})();


  function doTipo(t){var l=volumes(t),m=M.malha(l);l.forEach(function(o,i){E.set(0,0,o.rz||0);Q.setFromEuler(E);m.setMatrixAt(i,M4.compose(P.set(o.x,o.y,o.z),Q,S.set(o.w,o.h,o.d)))});return m}
  var OB={capacete:'laranja'},outros={};
  function outro(n,filhos){var g=new THREE.Group();filhos.forEach(function(f){g.add(f)});g.visible=false;M.grupo.add(g);outros[n]=g}
  outro('pequeno',[doTipo('pequeno'),folha([[-3.2,-2.6],[3.8,-2.6],[3.8,2.6],[-3.2,2.6]],-.3,.3),arvore(-2.5,0,1.7,.75),pessoa({},2.3,.08,1.9,.3,.66)]);
  outro('varios',[doTipo('varios'),folha([[-6.4,-5],[7,-5],[7,5],[-6.4,5]],-.3,.3),arvore(-5.6,0,.4,.6),arvore(-1.2,0,-4.2,.6),arvore(6.2,0,1.6,.7),arvore(1.9,0,4.3,.55),pessoa(OB,-.9,0,4,.3,.5),pessoa({},5.6,0,3.4,-.3,.5)]);
  /* os papéis: a mesma figura, cada um com o que usa, numa laje fina que continua de um para o outro */
  function papel(n,gente){outro(n,[folha([[-6,-.5],[6,-.5],[6,1.15],[-6,1.15]],-.12,.12)].concat(gente))}
  papel('g0',[pessoa({traz:'prancheta',e:'segura',d:'segura'},0,0,0,.25,1)]);
  papel('g1',[pessoa({capacete:'branco',e:'solto',d:'aponta',traz:'rolo'},-.12,0,0,.1,1)]);
  papel('g2',[pessoa({capacete:'laranja'},-.52,0,.02,.3,1),pessoa({capacete:'laranja',d:'segura',e:'segura'},.02,0,.14,.1,1),pessoa({capacete:'laranja'},.56,0,-.02,-.15,1)]);
  papel('g3',[pessoa({traz:'celular',d:'segura'},0,0,0,.25,1)]);
  var EST={
    etapas:{A:.46,fan:1,gr:1,yaw:-30,alt:16.6,lar:20.6,cy:4.6},
    dia:{yaw:-32,pi:34,F:1,alt:19.8,lar:20.8,cy:4.3,luz:.2},
    conferir:{yaw:-52,pi:18,P:1,alt:13.4,lar:20.8,cy:3.1},
    contas:{yaw:-20,pi:57,K:1,alt:22,lar:27.5,cy:0,luz:0},
    equipe:{yaw:-28,pi:17,D:1,S:1,alt:18,lar:20.6,cy:5.4,luz:.6},
    abre:{A:.8,gr:1,alt:16.6,lar:20.6,cy:4.6,luz:.4},
    camadas:{E:1,alt:26.6,lar:20.6,cy:9.5},
    plano:{yaw:-37,pi:25,alt:14.2,lar:20.6,cy:2.9,luz:.5},
    lote:{yaw:-30,A:0,gr:1,fan:1,alt:16.4,lar:20.6,cy:4.6,luz:0},
    pequeno:{outro:'pequeno',pi:25,alt:7.4,lar:10.6,cy:.55},varios:{outro:'varios',pi:25,alt:13.6,lar:18.6,cy:2.2}};
  ['g0','g1','g2','g3'].forEach(function(n){EST[n]={outro:n,yaw:0,pi:15,alt:2.2,lar:.1,cy:.83,luz:0}});
  function vistoria(p){itP.forEach(function(o,i){if(o.tipo==='fach'&&o.cor==='parede'){C.set(p&&o.pid===2?M.COR.laranja:M.COR.parede);M.mP.setColorAt(i,C)}});M.mP.instanceColor.needsUpdate=true}
  window.foto=function(n,w,h,dpr){var e=M.estado(null,EST[n]);M.tema();vistoria(e.P);Object.keys(outros).forEach(function(k){outros[k].visible=e.outro===k});M.gP.visible=!e.outro;if(e.outro){if(/^g/.test(n))e.lar=e.alt*w/h}else M.montar(e,0);M.enquadrar(w,h,e);
    M.R.setPixelRatio(dpr);M.R.setSize(w,h,false);M.R.setScissorTest(false);M.R.setViewport(0,0,w,h);M.R.shadowMap.needsUpdate=true;M.R.render(M.cena,M.cam);return M.R.domElement.toDataURL('image/png')};
})();
