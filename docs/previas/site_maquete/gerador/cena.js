/* global THREE */
/* A maquete branca: uma malha só de caixas (com o traço de borda no shader), gente e árvores lisas e o terreno em folhas.
   Câmera sem perspectiva, como desenho técnico. Sem material, sem país.

   Onde ela mora: cada lugar da página (.vivo) tem a PRÓPRIA tela, no fluxo da página. Quem move a tela na rolagem é o
   navegador; aqui só se desenha o que é de dentro (a montagem, a grua, as camadas). Um desenhista só, fora da página
   (WebGL), desenha e copia para a tela do lugar. O tamanho é medido uma vez por largura: a barra do navegador do celular,
   que muda a altura da janela no meio da rolagem, não mexe em nada. A luz é uma só, parada, em todos os lugares.

   As maquetes pequenas e a do fim giram em torno de si mesmas com a rolagem (GIRO): uma volta inteira enquanto o lugar cruza
   a tela, mais devagar perto do meio, onde ficam no ângulo de leitura. O giro é função só da posição, com um amortecimento
   curto: descer e subir passam pelos mesmos ângulos. Nada disso mexe no lugar nem no tamanho da tela. */
(function(){
  'use strict';
  var B=window.Base,$=B.$,raiz=document.documentElement,q=location.search,vivos=$('.palco.vivo'),R;
  function semDesenho(){raiz.classList.remove('espera-3d');vivos.forEach(function(p){p.classList.remove('pronto')})}
  if(B.parado&&!window.EM_FOTOS||/[?&]sem3d/.test(q)||!window.THREE)return semDesenho();
  try{R=new THREE.WebGLRenderer({antialias:true,alpha:true,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.EM_FOTOS})}catch{return semDesenho()}
  var cel=matchMedia('(max-width:820px),(pointer:coarse)').matches,g=Math.PI/180;
  var prende=function(x,a,b){return x<a?a:x>b?b:x},mist=function(a,b,t){return a+(b-a)*t},suave=function(t){t=prende(t,0,1);return t*t*(3-2*t)},sai=function(t){return 1-Math.pow(1-prende(t,0,1),3)},parado=false;
  var cena=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,1,400);
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.setClearColor(0,0);
  var ceu=new THREE.HemisphereLight(0xffffff,0xb9c4cf,1.75),sol=new THREE.DirectionalLight(0xffffff,2.1),SOL=[40*g,49*g];
  sol.castShadow=true;sol.shadow.mapSize.setScalar(window.EM_FOTOS?4096:cel?1536:2048);sol.shadow.normalBias=.03;sol.shadow.bias=-.0004;sol.shadow.radius=cel?2.5:3.5;cena.add(ceu,sol,sol.target);
  /* a mesma luz com a sombra na medida das maquetes pequenas: uma das duas acesa por vez */
  var solP=new THREE.DirectionalLight(0xffffff,2.1);solP.castShadow=true;solP.shadow.mapSize.setScalar(cel?640:1024);solP.shadow.normalBias=.05;solP.shadow.bias=-.0006;solP.shadow.radius=1.6;solP.visible=false;cena.add(solP,solP.target);
  sol.position.set(Math.sin(SOL[0])*Math.cos(SOL[1]),Math.sin(SOL[1]),Math.cos(SOL[0])*Math.cos(SOL[1])).multiplyScalar(70);[sol,solP].forEach(function(l){var c=l.shadow.camera;c.left=c.bottom=-19;c.right=c.top=19;c.near=1;c.far=150;c.updateProjectionMatrix()});solP.position.copy(sol.position);

  /* material das caixas: borda de 1 px desenhada no shader; janelas acendem no tema escuro */
  var U={uTraco:{value:new THREE.Color()},uForca:{value:.5},uNoite:{value:0},uDpr:{value:1}};
  function comTraco(m){m.onBeforeCompile=function(s){Object.assign(s.uniforms,U);
    s.vertexShader='attribute float aLuz;varying float vLuz;varying vec2 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=uv;vLuz=aLuz;');
    s.fragmentShader='uniform vec3 uTraco;uniform float uForca,uNoite,uDpr;varying float vLuz;varying vec2 vB;\n'+s.fragmentShader.replace('#include <dithering_fragment>','vec2 bd=min(vB,1.-vB)/max(fwidth(vB),vec2(1e-5));float tr=1.-smoothstep(uDpr*.55,uDpr*1.25,min(bd.x,bd.y));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.8,.47),max(vLuz,0.)*uNoite*.92);if(vLuz<-.5&&vLuz>-1.5)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.91,.505,.12),.62);if(vLuz<-1.5&&uNoite>.0)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.6,.7,.8),.55);gl_FragColor.rgb=mix(gl_FragColor.rgb,uTraco,tr*uForca*(vLuz>-.5?1.:vLuz<-1.5&&uNoite<.01?1.:0.));\n#include <dithering_fragment>')};return m}
  var COR={parede:0xffffff,laje:0xf1f4f6,pilar:0xe6ebf0,vidro:0xc3d6e6,interno:0xfafbfc,laranja:0xe8811f,azul:0x2f6aa3,base:0xf6f7f8,ferro:0xcfd8e0};

  /* ---------- um modelo = lista de caixas {x,y,z,w,h,d,cor,cam,ordem,...} numa malha instanciada ---------- */
  var M4=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),C=new THREE.Color(),UM=new THREE.Vector3(0,1,0),XV=new THREE.Vector3(1,0,0),QA=new THREE.Quaternion(),QB=new THREE.Quaternion();
  var cubo=new THREE.BoxGeometry(1,1,1);
  function malha(itens){var g=cubo.clone(),n=itens.length,luz=new Float32Array(n);itens.forEach(function(o,i){luz[i]=o.cor==='laranja'?-1:o.cor==='ferro'?-2:o.luz||0});g.setAttribute('aLuz',new THREE.InstancedBufferAttribute(luz,1));
    var m=new THREE.InstancedMesh(g,comTraco(new THREE.MeshLambertMaterial()),n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;itens.forEach(function(o,i){m.setColorAt(i,C.set(COR[o.cor]))});return m}
  var HA=1.62,V=2.2; /* altura do andar e vão */

  /* prédio principal: 4 x 3 vãos, com recuos em cima, para a silhueta não ser de casa nem de país nenhum */
  function predio(){var L=[],ordem=0;function cx(cam,cor,x,y,z,w,h,d,o){o=o||{};L.push(Object.assign({cam:cam,cor:cor,x:x,y:y,z:z,w:w,h:h,d:d,ordem:ordem++},o));return L[L.length-1]}
    var X=function(i){return(i-2)*V},Z=function(k){return(k-1.5)*V};
    /* quais vãos existem em cada andar */
    var pav=[[0,4,0,3],[0,4,0,3],[1,4,0,3],[2,4,0,2]];
    for(var a=0;a<4;a++){var p=pav[a],y=a*HA,fw=(p[1]-p[0])*V,fd=(p[3]-p[2])*V,mx=(X(p[0])+X(p[1]))/2,mz=(Z(p[2])+Z(p[3]))/2;
      for(var i=p[0];i<=p[1];i++)for(var k=p[2];k<=p[3];k++)cx(0,'pilar',X(i)*.985,y+HA/2,Z(k)*.985,.2,HA-.16,.2,{an:a,tipo:'pilar'});
      cx(0,'laje',mx,y+HA-.07,mz,fw+.34,.16,fd+.34,{an:a+.5,tipo:'laje'});
      /* divisórias e escada */
      cx(1,'interno',X(p[0]+1),y+HA/2-.05,mz-.4,.09,HA-.24,fd*.55,{an:a,tipo:'par'});cx(1,'interno',X(p[1]-1),y+HA/2-.05,mz+.5,.09,HA-.24,fd*.5,{an:a,tipo:'par'});cx(1,'interno',mx+.3,y+HA/2-.05,mz-.3,fw*.5,HA-.24,.09,{an:a,tipo:'par'});
      if(a<3)for(var e=0;e<7;e++)cx(1,'laje',X(3)+.35+e*.2,y+.1+e*.215,Z(1)+.55,.2,.12,.7,{an:a,tipo:'deg'});
      /* instalações: a prumada e os ramais, em laranja e azul */
      cx(1,'laranja',X(3)-.35,y+HA/2,Z(1)+.2,.1,HA,.1,{an:a,tipo:'tubo'});cx(1,'azul',X(3)-.6,y+HA/2,Z(1)+.2,.1,HA,.1,{an:a,tipo:'tubo'});
      cx(1,'laranja',mx,y+HA-.32,Z(1)+.2,fw*.84,.09,.09,{an:a,tipo:'tubo'});cx(1,'azul',mx-.2,y+HA-.32,Z(1)-.15,fw*.7,.08,.08,{an:a,tipo:'tubo'});
      /* fachada: cada vão é um painel (peitoril, verga, dois lados e o vidro) */
      var lados=[];for(i=p[0];i<p[1];i++){lados.push([X(i)+V/2,Z(p[3]),0,1]);lados.push([X(i)+V/2,Z(p[2]),0,-1])}for(k=p[2];k<p[3];k++){lados.push([X(p[1]),Z(k)+V/2,1,1]);lados.push([X(p[0]),Z(k)+V/2,1,-1])}
      lados.forEach(function(l,n){var g={an:a,tipo:'fach',nx:l[2]?l[3]:0,nz:l[2]?0:l[3],pid:a*100+n},ox=l[0]+g.nx*.17,oz=l[1]+g.nz*.17,larga=(n+a)%3===0;
        var bl=function(cor,du,yy,lu,hh,esp,luz){cx(2,cor,ox+(l[2]?0:du),y+yy,oz+(l[2]?du:0),l[2]?esp:lu,hh,l[2]?lu:esp,Object.assign({luz:luz||0},g))};
        var pe=a===0?.1:larga?.18:.46,ve=.26,jan=HA-pe-ve;bl('parede',0,pe/2,V-.03,pe,.13);bl('parede',0,HA-ve/2,V-.03,ve,.13);var ls=larga||a===0?.16:.5;bl('parede',-V/2+ls/2+.015,pe+jan/2,ls,jan,.13);bl('parede',V/2-ls/2-.015,pe+jan/2,ls,jan,.13);
        bl('vidro',0,pe+jan/2,V-2*ls-.03,jan,.05,1);if(larga||a===0)bl('parede',0,pe+jan/2,.06,jan,.1)});
      if(a===3){ /* coberturas */
        cx(3,'laje',mx,4*HA+.07,mz,fw+.42,.14,fd+.42,{an:4,tipo:'cob'});[[mx,mz+fd/2+.13,fw+.42,.1],[mx,mz-fd/2-.13,fw+.42,.1],[mx+fw/2+.13,mz,.1,fd+.3],[mx-fw/2-.13,mz,.1,fd+.3]].forEach(function(b){cx(3,'parede',b[0],4*HA+.26,b[1],b[2],.3,b[3],{an:4,tipo:'cob'})});
        cx(3,'interno',X(3)+.3,4*HA+.5,Z(1)-.3,1.5,.8,1.1,{an:4,tipo:'cob'});for(var s=0;s<4;s++)cx(3,'azul',X(2)+.55+s*.36,4*HA+.27,Z(1)+.95,.3,.05,.9,{an:4,tipo:'cob'});
        /* guarda-corpo dos terraços */
        cx(3,'laje',X(.5),2*HA+.05,0,V,.06,6.7,{an:2,tipo:'cob'});cx(3,'laje',X(3),3*HA+.05,Z(2.5),4.4,.06,V,{an:3,tipo:'cob'});
        /* em volta de todos os lados abertos: a maquete é vista por trás também */
        [[2,X(0),0,.05,6.6],[2,X(.5),Z(3),V,.05],[2,X(.5),Z(0),V,.05],[3,X(1),0,.05,6.6],[3,X(2.5),Z(3),3*V,.05],[3,X(1.5),Z(0),V,.05],[3,X(4),Z(2.5),.05,V]].forEach(function(b){cx(3,'vidro',b[1],b[0]*HA+.25,b[2],b[3],.36,b[4],{an:b[0],tipo:'cob'})})}
    }
    /* grua: mastro e lança de caixinhas; gira em torno do mastro */
    var gx=-6.1,gz=-3.6,topo=9.4;for(var m=0;m<13;m++){var yy=m*.72+.36;[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]].forEach(function(c){cx(4,'ferro',gx+c[0],yy,gz+c[1],.05,.72,.05,{tipo:'grua'})});cx(4,'ferro',gx,yy+.34,gz+.17,.36,.04,.04,{tipo:'grua'});cx(4,'ferro',gx,yy+.34,gz-.17,.36,.04,.04,{tipo:'grua'});cx(4,'ferro',gx,yy,gz+.17,.46,.03,.03,{tipo:'grua',rz:m%2?.95:-.95});cx(4,'ferro',gx+.17,yy,gz,.03,.03,.46,{tipo:'grua',rx:m%2?.95:-.95})}
    var G=function(cor,x,y,z,w,h,d,o){cx(4,cor,x,y,z,w,h,d,Object.assign({tipo:'lanca'},o))};
    G('ferro',4.2,topo,.14,9.6,.05,.05);G('ferro',4.2,topo,-.14,9.6,.05,.05);G('ferro',3.6,topo+.34,0,8.4,.05,.05);for(m=0;m<16;m++)G('ferro',-.2+m*.55,topo+.17,.07,.03,.42,.03,{rz:m%2?.7:-.7});G('ferro',-1.5,topo,0,3,.07,.34);G('pilar',-2.5,topo-.25,0,.8,.6,.5);G('ferro',0,topo+.7,0,.07,1.4,.07);G('ferro',-1.25,topo+.75,0,2.8,.03,.03,{rz:-.52});G('ferro',3,topo+.86,0,6.2,.03,.03,{rz:-.17,});G('interno',.35,topo-.32,.36,.5,.55,.45);
    G('laranja',6.4,topo-1,0,.03,2,.03,{cabo:1});G('parede',6.4,topo-2.4,0,2.1,.95,.12,{cabo:2});
    return L}

  /* os outros prédios: o pequeno e o conjunto */
  function volumes(tipo){var L=[];function cx(cor,x,y,z,w,h,d,o){L.push(Object.assign({cam:0,cor:cor,x:x,y:y,z:z,w:w,h:h,d:d,ordem:L.length},o||{}))}
    function bloco(x,z,nx,nz,n,vv,hh){for(var a=0;a<n;a++){cx('laje',x,a*hh+hh-.04,z,nx*vv+.16,.08,nz*vv+.16);cx('interno',x,a*hh+hh/2,z,nx*vv-.2,hh-.08,nz*vv-.2);for(var i=0;i<nx;i++){[1,-1].forEach(function(s){cx('vidro',x+(i-(nx-1)/2)*vv,a*hh+hh*.52,z+s*(nz*vv/2-.08),vv*.66,hh*.56,.06,{luz:(i*7+a*3+nx)%3?1:0})})}for(var k=0;k<nz;k++){[1,-1].forEach(function(s){cx('vidro',x+s*(nx*vv/2-.08),a*hh+hh*.52,z+(k-(nz-1)/2)*vv,.06,hh*.56,vv*.66,{luz:(k*5+a)%2})})}}cx('parede',x,n*hh+.06,z,nx*vv+.16,.12,nz*vv+.16)}
    if(tipo==='pequeno'){bloco(0,0,2,2,1,1.5,1.35);cx('laje',2.2,.04,.6,1.5,.08,2);cx('laje',2.2,1.35,.6,1.5,.08,2);cx('pilar',2.85,.68,1.5,.09,1.3,.09);cx('pilar',2.85,.68,-.3,.09,1.3,.09);return L}
    /* vários: torre, lâmina, galpão, pavilhão, escalonado, ponte */
    bloco(-3.6,-1.6,2,2,8,.95,.72);bloco(.3,-2.6,5,2,4,.9,.78);bloco(4.7,-1.2,2,3,6,.95,.74);bloco(-3.4,2.6,3,2,2,1,.85);bloco(3.6,3.3,2,2,1,1.3,1.1);
    cx('interno',.3,.75,1.9,3.4,1.5,2.6);for(var i=0;i<4;i++)cx('parede',-.97+i*.85,1.62,1.9,.8,.24,2.7,{rz:.16});for(i=0;i<3;i++)cx('vidro',-.8+i*1.1,.6,3.21,.8,1,.06,{luz:1});
    return L}


  /* gente de maquete: uma figura só, neutra (cabeça redonda, corpo liso, sem rosto, cabelo nem roupa). O que muda é o que
     ela traz: capacete, prancheta, rolo de projeto, celular. */
  var matL=new THREE.LineBasicMaterial({transparent:true,opacity:.55}),matP=new THREE.MeshLambertMaterial({color:0xffffff}),matO=new THREE.MeshLambertMaterial({color:0xe8811f}),matA=new THREE.MeshLambertMaterial({color:0x2f6aa3});
  /* o contato com o chão: um escurecido macio embaixo do pé, para ninguém flutuar */
  var matS=(function(){var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),d=x.createRadialGradient(64,64,6,64,64,64);d.addColorStop(0,'rgba(16,38,61,.55)');d.addColorStop(.45,'rgba(16,38,61,.24)');d.addColorStop(1,'rgba(16,38,61,0)');x.fillStyle=d;x.fillRect(0,0,128,128);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})})();
  /* de perto (os papéis, só imagem) o boneco sai com as curvas finas; na maquete, onde tem uns 20 px, com poucas faces */
  var fino=!!window.EM_FOTOS;
  function capsula(r,a,b,m){var d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),c=new THREE.Mesh(new THREE.CapsuleGeometry(r,d.length(),fino?6:2,fino?18:7),m||matP);c.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);c.quaternion.setFromUnitVectors(UM,d.normalize());return c}
  /* as peças de um boneco (ou de uma árvore) numa malha só por material: menos trabalho por quadro */
  function juntar(g){var por=new Map(),n=new THREE.Group();g.updateMatrixWorld(true);
    g.children.forEach(function(m){if(m.contato)return;var ge=m.geometry.clone().applyMatrix4(m.matrix);if(!por.has(m.material))por.set(m.material,[]);por.get(m.material).push(ge)});
    g.children.filter(function(m){return m.contato}).forEach(function(m){n.add(m)});
    por.forEach(function(ges,mat){var p=[],no=[],ix=[],b=0;ges.forEach(function(ge){var a=ge.attributes.position,q=ge.index;p.push.apply(p,a.array);no.push.apply(no,ge.attributes.normal.array);for(var i=0;i<q.count;i++)ix.push(q.getX(i)+b);b+=a.count});
      var u=new THREE.BufferGeometry();u.setAttribute('position',new THREE.Float32BufferAttribute(p,3));u.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));u.setIndex(ix);var m=new THREE.Mesh(u,mat);m.castShadow=m.receiveShadow=true;n.add(m)});return n}
  function figura(o){o=o||{};var g=new THREE.Group();
    var perfil=[[0,.64],[.09,.645],[.138,.69],[.15,.78],[.148,.9],[.168,1.08],[.19,1.26],[.182,1.35],[.13,1.42],[.055,1.455],[0,1.46]].map(function(p){return new THREE.Vector2(p[0],p[1])});
    var corpo=new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(fino?60:14),fino?40:14),matP);corpo.scale.z=.74;
    var cab=new THREE.Mesh(new THREE.SphereGeometry(.118,fino?30:12,fino?22:9),matP);cab.position.y=1.6;cab.scale.y=1.08;
    var pe=new THREE.Mesh(new THREE.CircleGeometry(.34,fino?40:14),matS);pe.rotation.x=-Math.PI/2;pe.position.y=.006;pe.renderOrder=2;pe.contato=true;
    g.add(corpo,cab,pe);[-1,1].forEach(function(l){var p=new THREE.Mesh(new THREE.CylinderGeometry(.079,.054,.72,fino?26:8),matP),q=new THREE.Mesh(new THREE.SphereGeometry(.057,fino?20:7,fino?14:5),matP);p.position.set(l*.071,.4,0);p.rotation.z=l*.012;q.position.set(l*.068,.045,.018);q.scale.set(1,.8,1.5);g.add(p,q)});
    var br={solto:[[.182,1.3,.02],[.215,1.06,.03],[.19,.84,.08]],segura:[[.182,1.3,.02],[.215,1.08,.08],[.11,1.05,.25]],aponta:[[.182,1.3,.02],[.33,1.17,.16],[.5,1.33,.27]]};
    [[-1,o.e||'solto'],[1,o.d||'solto']].forEach(function(l){var p=br[l[1]].map(function(q){return[q[0]*l[0],q[1],q[2]]});g.add(capsula(.043,p[0],p[1]),capsula(.038,p[1],p[2]))});
    if(o.capacete){var h=new THREE.Mesh(new THREE.SphereGeometry(.137,fino?30:12,fino?14:5,0,Math.PI*2,0,Math.PI/2),o.capacete==='branco'?matP:matO);h.position.y=1.625;h.scale.y=.92;var ab=new THREE.Mesh(new THREE.CylinderGeometry(.158,.158,.016,fino?34:12),h.material);ab.position.set(0,1.628,.024);g.add(h,ab)}
    if(o.traz==='prancheta'){var t=new THREE.Mesh(new THREE.BoxGeometry(.25,.33,.022),matA);t.position.set(0,1.12,.28);t.rotation.x=-.5;g.add(t)}
    if(o.traz==='rolo'){var c2=capsula(.036,[-.235,.62,.1],[-.2,1.12,.13]);g.add(c2)}
    if(o.traz==='celular'){var ce=new THREE.Mesh(new THREE.BoxGeometry(.085,.165,.016),matA);ce.position.set(.1,1.12,.28);ce.rotation.x=-.45;g.add(ce)}
    return juntar(g)}
  function pessoa(o,x,y,z,ry,e){var g=figura(o);g.position.set(x,y,z);g.rotation.y=ry||0;g.scale.setScalar(e||.72);return g}

  /* terreno: folhas de papel empilhadas, em curva de nível */
  var matT=new THREE.MeshLambertMaterial({color:0xffffff});
  function folha(pts,y,h){var s=new THREE.Shape();pts.forEach(function(p,i){if(!i)s.moveTo(p[0],p[1]);else if(p.length===2)s.lineTo(p[0],p[1]);else s.bezierCurveTo(p[0],p[1],p[2],p[3],p[4],p[5])});s.closePath();var g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:22});g.rotateX(-Math.PI/2);var m=new THREE.Mesh(g,matT);m.position.y=y;m.castShadow=m.receiveShadow=true;m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,32),matL));return m}
  function terreno(){var g=new THREE.Group(),a=7.7,b=6;g.add(folha([[-a,-b],[a,-b],[a,b],[-a,b]],-.62,.3));g.add(folha([[-a,-b],[a,-b],[a,b],[-a,b]],-.32,.3));
    g.add(folha([[a,b],[a,-1.6],[a-1.6,-.4,a-1.4,2,a-2.1,3.2],[a-3,4.4,1.4,4.2,.4,b]],-.02,.24));g.add(folha([[a,b],[a,.6],[a-1,1.4,a-.9,2.8,a-1.4,4],[a-2,5.2,3.4,5,2.7,b]],.22,.24));g.add(folha([[a,b],[a,2.8],[a-.6,3.4,a-.5,4.2,a-.9,5],[a-1.3,5.7,5.6,5.8,5,b]],.46,.24));
    var eixo=[];for(var i=0;i<5;i++)eixo.push((i-2)*V,0,-5.4,(i-2)*V,0,4.6);for(i=0;i<4;i++)eixo.push(-6.2,0,(i-1.5)*V,5.6,0,(i-1.5)*V);var ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(eixo,3));var l=new THREE.LineSegments(ge,matE);l.position.y=.004;g.add(l);
    [[7,.7,-5.6,1],[6.2,.7,-4.8,.7],[-7.2,0,5.4,.9],[6.9,.7,-3.6,.8],[-7.4,0,3.6,.65]].forEach(function(t){g.add(arvore(t[0],t[1]-0,t[2],t[3]))});return g}
  var matE=new THREE.LineBasicMaterial({color:0xe8811f,transparent:true,opacity:.75}),gBola=new THREE.SphereGeometry(.62,18,12),gTr=new THREE.CylinderGeometry(.035,.035,1,6);
  function arvore(x,y,z,e){var g=new THREE.Group(),b=new THREE.Mesh(gBola,matT),t=new THREE.Mesh(gTr,matT);b.position.y=1.35;t.position.y=.45;b.castShadow=b.receiveShadow=true;g.add(b,t);g.position.set(x,y,z);g.scale.setScalar(e);return g}

  /* ---------- montagem ---------- */
  var itP=predio(),mP=malha(itP),grupo=new THREE.Group(),gP=new THREE.Group();mP.instanceMatrix.setUsage(THREE.DynamicDrawUsage);var chao=terreno();gP.add(chao,mP);grupo.add(gP);cena.add(grupo);
  /* lista de materiais: cada tipo de peça deitado e arrumado no chão */
  (function(){var de=function(tp){return itP.filter(function(o){return o.tipo===tp})};
    de('pilar').forEach(function(o,i){o.k=[-10.3+(i%33)*.32,.12,-6.5+Math.floor(i/33)*1.8,1.5708,0]});
    de('par').forEach(function(o,i){var l=[[-9.2,-2.1],[-7,-2.1],[-3.9,-2.1]][i%3];o.k=[l[0],.06+Math.floor(i/3)*.12,l[1],1.5708,o.w<o.d?1.5708:0]});
    de('deg').forEach(function(o,i){o.k=[-1.6+(i%3)*.28,.08+Math.floor(i/3)*.14,-2.3,0,0]});
    de('laje').forEach(function(o,i){o.k=[5.7+i*.12,.1+i*.3,-4+i*.12,0,0]});de('cob').forEach(function(o,i){o.k=[4.2+(i%4)*1.1,1.5+i*.09,-3.4+(i%3)*.5,0,0]});
    de('tubo').forEach(function(o,i){o.k=[-10.3+(i%4)*.2+(o.h>1?0:3.4+Math.floor(i/8)*1.2),.08+(o.h>1?Math.floor(i/4)*.12:(i%8)*.05),o.h>1?-2.1+3.1:.45+(i%8)*.17-.35,o.h>1?1.5708:0,0]});
    var ps={};itP.forEach(function(o){if(o.tipo==='fach')(ps[o.pid]=ps[o.pid]||[]).push(o)});
    Object.keys(ps).forEach(function(k,i){var cp=ps[k],bx=-9.3+(i%10)*2.07,bz=2.55+Math.floor(i/10)*1.62;cp.forEach(function(o){var u=o.nx?1:0,ref=cp.reduce(function(s,z){return s+(u?z.z:z.x)},0)/cp.length,du=(u?o.z:o.x)-ref;o.k=[bx+du,.08,bz+(HA/2-(o.y-Math.floor(o.an)*HA)),1.5708,u?1.5708:0]})})})();
  function doTipo(t){var l=volumes(t),m=malha(l);l.forEach(function(o,i){E.set(0,0,o.rz||0);Q.setFromEuler(E);m.setMatrixAt(i,M4.compose(P.set(o.x,o.y,o.z),Q,S.set(o.w,o.h,o.d)))});return m}
  var outros={};function outro(n,filhos){var g=new THREE.Group();filhos.forEach(function(f){g.add(f)});g.visible=false;grupo.add(g);outros[n]=g}
  /* fantasma: o contorno do que ainda vai existir */
  var fan=[];[[0,0,0,8.8,2*HA,6.6],[1.1,2*HA,0,6.6,HA,6.6],[2.2,3*HA,-1.1,4.4,HA,4.4]].forEach(function(b){var g=new THREE.EdgesGeometry(new THREE.BoxGeometry(b[3],b[4],b[5]));g.translate(b[0],b[1]+b[4]/2,b[2]);var p=g.attributes.position.array;for(var i=0;i<p.length;i++)fan.push(p[i]);for(i=1;i<b[4]/HA;i++){var y=b[1]+i*HA,w=b[3]/2,d=b[5]/2;fan.push(-w+b[0],y,d+b[2],w+b[0],y,d+b[2],w+b[0],y,d+b[2],w+b[0],y,-d+b[2])}});
  var gf=new THREE.BufferGeometry();gf.setAttribute('position',new THREE.Float32BufferAttribute(fan,3));var matF=new THREE.LineDashedMaterial({dashSize:.24,gapSize:.17,transparent:true,opacity:0}),fant=new THREE.LineSegments(gf,matF);fant.computeLineDistances();gP.add(fant);
  /* pessoas do prédio: nas lajes e no chão */
  var CP={capacete:'laranja'},PR={capacete:'branco',traz:'prancheta',e:'segura',d:'segura'};
  var povo=[[CP,-2.6,0,2.2,.3],[{},-1.9,0,2.5,-.3],[PR,.6,0,2.4,0],[CP,-3.2,1,1.9,.2],[{capacete:'branco'},.4,1,2.2,-.5],[CP,2.6,1,2.3,.4],[PR,-.4,2,2,.2],[CP,2.2,2,2.4,-.3],[CP,3.4,3,.6,.3],[CP,-6.6,0,1.6,.6],[PR,5.4,0,-3.6,-.5]].map(function(p){var o=pessoa(p[0],p[1],0,p[3],p[4]);o.an=p[2];o.fora=Math.abs(p[1])>5;gP.add(o);return o});
  outro('pequeno',[doTipo('pequeno'),folha([[-3.2,-2.6],[3.2,-2.6],[3.2,2.6],[-3.2,2.6]],-.3,.3),arvore(-2.5,0,1.7,.75),pessoa({},2.3,.08,1.9,.3,.66)]);
  outro('varios',[doTipo('varios'),folha([[-6.4,-5],[6.7,-5],[6.7,5],[-6.4,5]],-.3,.3),arvore(-5.6,0,.4,.6),arvore(-1.2,0,-4.2,.6),arvore(6.1,0,1.6,.7),arvore(1.9,0,4.3,.55),pessoa(CP,-.9,0,4,.3,.5),pessoa({},5.6,0,3.4,-.3,.5)]);
  /* as peças arrumadas de uma vez, para as cenas em que só o giro muda: nada é refeito na rolagem */
  function arrumada(s){var m=new THREE.InstancedMesh(mP.geometry,mP.material,itP.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.visible=false;
    itP.forEach(function(o,i){m.setColorAt(i,C.set(s.P&&o.pid===2&&o.tipo==='fach'&&o.cor==='parede'?COR.laranja:COR[o.cor]))});pecas(s,0,m);gP.add(m);return m}
  var ex=[0,5.6,10.6,14.2,0];
  function pecas(s,agora,mP){var i,o,n=itP.length;var aG=s.gr,giro=-.62+Math.sin(agora*.22)*.07*(parado?0:1)+(1-s.A)*.5,cg=Math.cos(giro),sg=Math.sin(giro),gx=-6.1,gz=-3.6,avanco=s.A<.8?s.A*1.28:1.024+(s.A-.8)*2.3; /* com A=1, até a última peça da cobertura está no lugar */
    for(i=0;i<n;i++){o=itP[i];var x=o.x,y=o.y,z=o.z,rx=o.rx||0,ry=0,rz=o.rz||0,k=1;
      if(o.cam===4){if(aG<.02){k=.0001}else{if(o.tipo==='lanca'){var lx=o.x*aG,lz=o.z*aG;if(o.cabo===2)y+=(1-s.A)*-3.2+Math.sin(agora*.6)*.06*(parado?0:1);if(o.cabo===1){var des=(1-s.A)*3.2;S.y=0;y-=des/2;o._h=o.h+des}x=gx+lx*cg+lz*sg;z=gz-lx*sg+lz*cg;ry=giro}
        /* a grua se recolhe no próprio lugar (nunca atravessa o chão) */
        if(aG<1){y*=aG;k=aG}}}
      else{
        var ad=o.an>=1?Math.floor(o.an):0;
        y+=ex[o.cam]*s.E;                                   /* camadas abertas */
        if(s.F>0&&(o.an>1||(o.cam===3)))y+=s.F*(o.an>=1.5||o.cam===3?6.2:0);  /* levanta o que está em cima do 2º andar */
        if(s.S>0)y+=s.S*ad*1.45;                            /* andares separados */
        if(o.tipo==='fach'){var fo=s.P*(.75+((o.pid*37)%7)*.05);if(o.pid===2)fo+=s.P*1.7;x+=o.nx*fo;z+=o.nz*fo;if(s.D>0&&o.nz===1&&(s.S>.01||o.an<3))y+=s.D*(o.an===3?0:0),k=1-s.D*.9999*(o.nz===1?1:0)}
        /* montagem: as peças chegam de cima, de baixo para cima no prédio */
        var od=(ad*.72+o.cam*.5+(o.ordem%23)/60+(o.x>1&&o.z<0?.5:0)+(o.cam>1?.25:0))/4.6,pr=prende((avanco-od)/.26,0,1);if(pr<1){var q2=1-sai(pr);y+=q2*4.2;if(pr<=.02)k=.0001;else k*=Math.min(1,.35+pr*1.4)}
        if(s.K>0&&o.k){var at=prende(s.K*1.5-((o.ordem*13)%50)/100,0,1);at=suave(at);var arco=Math.sin(at*Math.PI)*2.4;x=mist(x,o.k[0],at);y=mist(y,o.k[1],at)+arco;z=mist(z,o.k[2],at);rx=o.k[3]*at;ry=o.k[4]*at}
      }
      if(rx||ry||rz){E.set(rx,ry,rz,'YXZ');if(o.k&&s.K>0){QA.setFromAxisAngle(XV,rx);QB.setFromAxisAngle(UM,ry);Q.copy(QA).multiply(QB)}else Q.setFromEuler(E)}else Q.identity();
      mP.setMatrixAt(i,M4.compose(P.set(x,y,z),Q,S.set(o.w*k,(o._h||o.h)*k,o.d*k)))}
    mP.instanceMatrix.needsUpdate=true}
  /* s: o estado; pronta: a malha já arrumada desta cena (senão, a que se mexe) */
  function montar(s,agora,pronta){Object.keys(outros).forEach(function(k){outros[k].visible=s.outro===k});gP.visible=!s.outro;if(s.outro)return;
    gP.children.forEach(function(m){if(m.isInstancedMesh)m.visible=m===(pronta||mP)});if(!pronta)pecas(s,agora,mP);
    povo.forEach(function(p){p.visible=(p.fora||Math.max(s.D,s.F,s.S)>.35&&(s.F<.3||p.an<2)&&s.A>.5)&&s.K<.5;p.position.y=p.an*HA+.02+s.S*p.an*1.45});
    matF.opacity=s.fan*.95;fant.visible=s.fan>.02;chao.visible=s.K<.5;chao.position.y=-s.K*3}

  /* ---------- estados ---------- */
  var EST={
    abre:{yaw:-37,pi:22,A:.8,gr:1,alt:16.6,lar:20.6,cy:4.6,luz:.4},
    camadas:{yaw:-37,pi:22,A:1,alt:26.6,lar:20.6,cy:9.5,luz:.3},
    /* as que giram: o ângulo daqui é o de leitura; o quadro (alt, lar, cy) cabe a maquete em qualquer ângulo da volta
       (gerador/fotos.cjs limites) */
    etapas:{A:.46,fan:1,gr:1,yaw:-30,alt:18.4,lar:20.6,cy:5.07},
    dia:{yaw:-32,pi:34,F:1,alt:20.7,lar:20.2,cy:4.89},
    conferir:{yaw:-52,pi:18,P:1,alt:12.3,lar:20.2,cy:2.49},
    contas:{yaw:-20,pi:57,K:1,alt:24.8,lar:29.3,cy:0.08},
    equipe:{yaw:-28,pi:17,D:1,S:1,alt:17.8,lar:20.2,cy:5.43},
    pequeno:{outro:'pequeno',pi:25,alt:5.1,lar:8.5,cy:0.48},
    plano:{yaw:-37,pi:25,alt:13.8,lar:20.2,cy:2.21},
    varios:{outro:'varios',pi:25,alt:11.7,lar:17.1,cy:2.08},
    fim:{yaw:-37,pi:22,alt:18.4,lar:20.7,cy:5.07}};
  var GIRO={etapas:1,dia:1,conferir:1,contas:1,equipe:1,pequeno:1,plano:1,varios:1,fim:1};
  /* a volta: p vai de 0 (o lugar entra por baixo) a 1 (sai por cima); no meio, o ângulo de leitura, e perto dele mais devagar */
  function volta(p){var u=prende(p,0,1)-.5;return 360*(.4*u+2.4*u*u*u)}
  /* a do fim se monta enquanto gira: o lote com o contorno, a grua trazendo as peças, os andares assentando, a obra pronta */
  function doFim(p){var m=prende((p-.1)/.42,0,1);return estado('fim',{A:suave(m),S:.55*suave(m*2.2)*(1-suave((p-.36)/.2)),fan:1-suave((p-.34)/.14),gr:1-suave((p-.56)/.12)})}
  function estado(n,mais){return Object.assign({yaw:-37,pi:22,A:1,E:0,D:0,F:0,P:0,K:0,S:0,gr:0,fan:0,alt:12,lar:17,cy:3,luz:.3},EST[n]||{},mais)}
  var noite=0;function tema(){var e=raiz.getAttribute('data-theme')==='dark';U.uTraco.value.set(e?0x0a1725:0x0f3a63);U.uForca.value=e?.62:.5;noite=e?1:0;ceu.intensity=e?.95:1.75;ceu.color.set(e?0x9fc0e6:0xffffff);ceu.groundColor.set(e?0x16283c:0xb9c4cf);sol.intensity=solP.intensity=e?.85:2.1;sol.color.set(e?0xbfd6f2:0xffffff);solP.color.copy(sol.color);matL.color.set(e?0x0a1725:0x0f3a63);matF.color.set(e?0xf2953a:0x0f3a63);matE.color.set(e?0xf2953a:0xe8811f);matO.emissive.set(e?0x6b3408:0);matA.emissive.set(e?0x12385f:0);U.uNoite.value=noite}

  /* desenha a cena de agora num quadro de w por h, com a maquete inteira dentro */
  var CF=new THREE.Vector3(),CU=new THREE.Vector3(),bw=0,bh=0;
  function enquadrar(w,h,s){var k=Math.min(w/s.lar,h/s.alt);cam.left=-w/2/k;cam.right=w/2/k;cam.top=h/2/k;cam.bottom=-h/2/k;cam.updateProjectionMatrix();
    var p=s.pi*g;CF.set(0,Math.sin(p),Math.cos(p));cam.position.copy(CF).multiplyScalar(120);cam.up.set(0,1,0);cam.lookAt(0,0,0);cam.updateMatrixWorld();
    grupo.rotation.y=s.yaw*g;grupo.position.set(0,-s.cy,0)}
  function pintar(w,h,dpr,sombra){solP.visible=!window.EM_FOTOS&&w<340;sol.visible=!solP.visible;U.uDpr.value=dpr*prende(w/420,.45,1);w=Math.round(w*dpr);h=Math.round(h*dpr);if(w>bw||h>bh){bw=Math.max(w,bw);bh=Math.max(h,bh);R.setPixelRatio(1);R.setSize(bw,bh,false)}R.setViewport(0,bh-h,w,h);R.setScissor(0,bh-h,w,h);R.setScissorTest(true);if(sombra)R.shadowMap.needsUpdate=true;R.render(cena,cam)}

  /* ---------- os lugares da página ---------- */
  var dpr=Math.min(devicePixelRatio||1,2),larg=0,alto=0,L=vivos.map(function(e){return{e:e,n:e.dataset.palco,t:$('canvas',e)[0],visto:false,s:null}});
  function medir(){var w=raiz.clientWidth;if(w===larg)return;larg=w;alto=raiz.clientHeight;L.forEach(function(l){l.w=l.t.clientWidth;l.h=l.t.clientHeight;
      /* as pequenas têm mais pontos do que a tela mostra: o traço fica fino e limpo ao girar */
      l.d=l.w<200?prende((devicePixelRatio||1)*1.5,2,3):l.w<340?2:dpr;l.t.width=Math.round(l.w*l.d);l.t.height=Math.round(l.h*l.d);l.x=l.t.getContext('2d');l.sujo=true;
      /* perto do fim da página o lugar não chega a sair por cima: a volta se completa no fim da rolagem */
      if(GIRO[l.n]){var q=l.e.getBoundingClientRect(),fim=(alto-(q.top+scrollY-raiz.scrollHeight+alto))/(alto+q.height);l.resto=.5/(prende(fim,.6,1)-.5)}})}
  /* a do fim não tem relógio: é a mesma descendo e subindo */
  function desenhar(l,s){montar(s,l.n==='fim'?0:tempo,l.m);enquadrar(l.w,l.h,s);pintar(l.w,l.h,l.d,true);l.x.clearRect(0,0,l.t.width,l.t.height);l.x.drawImage(R.domElement,0,0,l.t.width,l.t.height,0,0,l.t.width,l.t.height);l.sujo=false}
  /* a abertura monta o prédio uma vez; no computador a grua continua girando devagar, no celular ela para */
  var tempo=0,ini=0,MONTA=2.6;
  function cenaDe(l,dt){
    if(GIRO[l.n]){var q=l.e.getBoundingClientRect(),alvo=prende((alto-q.top)/(alto+q.height),0,1);if(alvo>.5)alvo=.5+Math.min(.5,(alvo-.5)*l.resto);
      /* fora da vista, já nasce no ângulo certo; à vista, sai do ângulo da imagem pronta; depois, um amortecimento de uns 80 ms */
      if(l.q===undefined)l.q=q.bottom>0&&q.top<alto?.5:alvo;l.q=l.q+(alvo-l.q)*(1-Math.exp(-dt/.08));if(Math.abs(alvo-l.q)<.0004)l.q=alvo;
      if(l.q===l.p&&!l.sujo)return null;l.p=l.q;
      var b=l.n==='fim'?doFim(l.q):l.b||(l.b=estado(l.n)),c=Object.assign({},b,{yaw:b.yaw+volta(l.q)});if(l.n!=='fim'&&!b.outro&&!l.m)l.m=arrumada(b);
      return{s:c,viva:l.q!==alvo}}
    if(l.n==='abre'){var m=prende(ini/MONTA,0,1);return{s:estado('abre',{A:.8*sai(m)}),viva:m<1||!cel}}
    /* as camadas: abrem quando a maquete entra e as peças sobem e somem quando ela sai */
    var r=l.e.getBoundingClientRect(),p=prende((alto-r.top)/(alto+r.height),0,1),e=suave((p-.22)/.26),f=suave((p-.6)/.24);
    if(l.p!==undefined&&Math.abs(l.p-p)<.0008&&!l.sujo)return null;l.p=p;l.t.style.opacity=(1-f*f).toFixed(3);
    return{s:estado('camadas',{E:e,A:1-f*.55}),viva:false}}
  var ligado=false,ult=0,rolou=0;
  function quadro(t){if(document.hidden){ligado=false;return}var passou=Math.min(.25,(t-ult)/1000),dt=Math.min(.05,passou);ult=t;tempo+=dt;var viva=false;
    L.forEach(function(l){if(!l.visto&&!l.sujo)return;if(l.n==='abre'&&l.visto)ini+=dt;var c=cenaDe(l,passou);if(c){desenhar(l,c.s);viva=viva||c.viva&&l.visto}});
    if(viva||rolou-->0)requestAnimationFrame(quadro);else ligado=false}
  function acorda(){if(!ligado&&!document.hidden){ligado=true;ult=performance.now();requestAnimationFrame(quadro)}}
  window.Maquete={cam:cam,cena:cena,grupo:grupo,gP:gP,itP:itP,mP:mP,COR:COR,malha:malha,folha:folha,arvore:arvore,pessoa:pessoa,figura:figura,estado:estado,montar:montar,arrumada:arrumada,outros:outros,outro:outro,volta:volta,doFim:doFim,EST:EST,enquadrar:enquadrar,pintar:pintar,traco:function(w,d){U.uDpr.value=d},tema:tema,R:R,lugares:L};
  if(window.EM_FOTOS)return;
  B.tema=function(){tema();L.forEach(function(l){l.sujo=true;l.p=undefined});acorda()};
  R.domElement.addEventListener('webglcontextlost',function(e){e.preventDefault();L=[];semDesenho()});
  addEventListener('scroll',function(){rolou=3;acorda()},{passive:true});
  addEventListener('resize',function(){medir();acorda()});
  document.addEventListener('visibilitychange',acorda);
  var olho=new IntersectionObserver(function(es){es.forEach(function(x){L.forEach(function(l){if(l.e===x.target)l.visto=x.isIntersecting})});acorda()},{rootMargin:'20% 0px'});L.forEach(function(l){olho.observe(l.e)});
  /* tudo pronto antes de aparecer: tamanho, materiais e sombras de todos os lugares, com um quadro desenhado em cada um */
  tema();medir();montar(estado('abre',{A:0}),0);R.compile(cena,cam);
  L.forEach(function(l){var c=cenaDe(l,0);desenhar(l,c.s);l.e.classList.add('pronto')});acorda();
})();
