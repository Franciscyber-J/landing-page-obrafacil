/* global THREE */
/* A maquete branca. Tudo é caixa (uma só malha instanciada, traço de borda no shader), mais gente recortada,
   árvores-bola e um terreno em camadas de papel. Câmera sem perspectiva, como desenho técnico. A maquete mora em lugares
   da página (data-palco) e viaja de um para o outro com a rolagem. Sem material, sem país. */
(function(){
  'use strict';
  var B=window.Base,$=B.$,raiz=document.documentElement,q=location.search;
  function reserva(){raiz.classList.add('sem-3d');$('[data-palco] img').forEach(function(i){var t=raiz.getAttribute('data-theme')==='dark'?'escuro':'claro';i.src=i.dataset.src.replace('TEMA',t);i.hidden=false})}
  var tela=document.getElementById('maquete'),R;
  try{if(/[?&]sem3d/.test(q)||!window.THREE)throw 0;R=new THREE.WebGLRenderer({canvas:tela,antialias:true,alpha:true,powerPreference:'high-performance',stencil:false,preserveDrawingBuffer:/[?&]teste/.test(q)})}catch{B.tema=reserva;reserva();return}
  var cel=matchMedia('(max-width:820px),(pointer:coarse)').matches,parado=B.parado,teste=/[?&]teste/.test(q);
  raiz.classList.add('com-3d');
  var prende=function(x,a,b){return x<a?a:x>b?b:x},mist=function(a,b,t){return a+(b-a)*t},suave=function(t){t=prende(t,0,1);return t*t*(3-2*t)},sai=function(t){return 1-Math.pow(1-prende(t,0,1),3)};
  var cena=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,1,8000);
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setClearColor(0,0);
  var ceu=new THREE.HemisphereLight(0xffffff,0xb9c4cf,1.75),sol=new THREE.DirectionalLight(0xffffff,2.1);sol.castShadow=true;sol.shadow.mapSize.set(cel?1024:2048,cel?1024:2048);sol.shadow.normalBias=1.2;sol.shadow.bias=-.0004;sol.shadow.radius=cel?3:4;cena.add(ceu,sol,sol.target);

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
        cx(3,'vidro',X(1)-.06,2*HA+.32+0,0,.05,.5,6.6,{an:2,tipo:'cob'});cx(3,'laje',X(.5),2*HA+.05,0,V,.06,6.7,{an:2,tipo:'cob'});cx(3,'vidro',X(3),3*HA+.32,Z(3)-.02,4.4,.5,.05,{an:3,tipo:'cob'});cx(3,'laje',X(3),3*HA+.05,Z(2.5),4.4,.06,V,{an:3,tipo:'cob'})}
    }
    /* grua: mastro e lança de caixinhas; gira em torno do mastro */
    var gx=-6.1,gz=-3.6,topo=9.4;for(var m=0;m<13;m++){var yy=m*.72+.36;[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]].forEach(function(c){cx(4,'ferro',gx+c[0],yy,gz+c[1],.05,.72,.05,{tipo:'grua'})});cx(4,'ferro',gx,yy+.34,gz+.17,.36,.04,.04,{tipo:'grua'});cx(4,'ferro',gx,yy+.34,gz-.17,.36,.04,.04,{tipo:'grua'});cx(4,'ferro',gx,yy,gz+.17,.46,.03,.03,{tipo:'grua',rz:m%2?.95:-.95});cx(4,'ferro',gx+.17,yy,gz,.03,.03,.46,{tipo:'grua',rx:m%2?.95:-.95})}
    var G=function(cor,x,y,z,w,h,d,o){cx(4,cor,x,y,z,w,h,d,Object.assign({tipo:'lanca'},o))};
    G('ferro',4.2,topo,.14,9.6,.05,.05);G('ferro',4.2,topo,-.14,9.6,.05,.05);G('ferro',3.6,topo+.34,0,8.4,.05,.05);for(m=0;m<16;m++)G('ferro',-.2+m*.55,topo+.17,.07,.03,.42,.03,{rz:m%2?.7:-.7});G('ferro',-1.5,topo,0,3,.07,.34);G('pilar',-2.5,topo-.25,0,.8,.6,.5);G('ferro',0,topo+.7,0,.07,1.4,.07);G('ferro',-1.25,topo+.75,0,2.8,.03,.03,{rz:-.52});G('ferro',3,topo+.86,0,6.2,.03,.03,{rz:-.17,});G('interno',.35,topo-.32,.36,.5,.55,.45);
    G('laranja',6.4,topo-1,0,.03,2,.03,{cabo:1});G('parede',6.4,topo-2.4,0,2.1,.95,.12,{cabo:2});
    return L}

  function volumes(tipo){var L=[];function cx(cor,x,y,z,w,h,d,o){L.push(Object.assign({cam:0,cor:cor,x:x,y:y,z:z,w:w,h:h,d:d,ordem:L.length},o||{}))}
    function bloco(x,z,nx,nz,n,vv,hh){for(var a=0;a<n;a++){cx('laje',x,a*hh+hh-.04,z,nx*vv+.16,.08,nz*vv+.16);cx('interno',x,a*hh+hh/2,z,nx*vv-.2,hh-.08,nz*vv-.2);for(var i=0;i<nx;i++){[1,-1].forEach(function(s){cx('vidro',x+(i-(nx-1)/2)*vv,a*hh+hh*.52,z+s*(nz*vv/2-.08),vv*.66,hh*.56,.06,{luz:(i*7+a*3+nx)%3?1:0})})}for(var k=0;k<nz;k++){[1,-1].forEach(function(s){cx('vidro',x+s*(nx*vv/2-.08),a*hh+hh*.52,z+(k-(nz-1)/2)*vv,.06,hh*.56,vv*.66,{luz:(k*5+a)%2})})}}cx('parede',x,n*hh+.06,z,nx*vv+.16,.12,nz*vv+.16)}
    if(tipo==='pequeno'){bloco(0,0,2,2,1,1.5,1.35);cx('laje',2.2,.04,.6,1.5,.08,2);cx('laje',2.2,1.35,.6,1.5,.08,2);cx('pilar',2.85,.68,1.5,.09,1.3,.09);cx('pilar',2.85,.68,-.3,.09,1.3,.09);return L}
    /* vários: torre, lâmina, galpão, pavilhão, escalonado, ponte */
    bloco(-3.6,-1.6,2,2,8,.95,.72);bloco(.3,-2.6,5,2,4,.9,.78);bloco(4.7,-1.2,2,3,6,.95,.74);bloco(-3.4,2.6,3,2,2,1,.85);bloco(3.6,3.3,2,2,1,1.3,1.1);
    cx('interno',.3,.75,1.9,3.4,1.5,2.6);for(var i=0;i<4;i++)cx('parede',-.97+i*.85,1.62,1.9,.8,.24,2.7,{rz:.16});for(i=0;i<3;i++)cx('vidro',-.8+i*1.1,.6,3.21,.8,1,.06,{luz:1});
    return L}

  /* gente recortada em papel: homens e mulheres, sem rosto nem roupa de lugar nenhum */
  /* contorno de papel recortado: meio corpo espelhado, com os braços de cada um; curva suave que passa pelos pontos */
  function silhueta(t){
    var H={ /* do tornozelo ao ombro, lado direito, homem e mulher */
      m:{perna:[[.022,.76],[.03,.42],[.034,.05],[.02,0],[.15,0],[.155,.035],[.124,.075],[.138,.42],[.146,.72],[.188,.74],[.182,1.0],[.182,1.18]],ombro:[[.208,1.37],[.12,1.43],[.052,1.455],[.047,1.52]]},
      f:{perna:[[.02,.72],[.028,.42],[.03,.05],[.016,0],[.132,0],[.137,.03],[.108,.07],[.122,.42],[.13,.68],[.182,.7],[.168,1.0],[.163,1.18]],ombro:[[.186,1.345],[.105,1.405],[.045,1.43],[.04,1.5]]}};
    var BR={ /* braço: do sovaco ao ombro, passando pela mão */
      solto:[[.196,1.02],[.212,.82],[.226,.75],[.262,.77],[.262,.98],[.25,1.2]],
      dobra:[[.2,1.08],[.21,.99],[.1,1.04],[.085,1.1],[.13,1.13],[.262,1.05],[.285,1.02],[.268,1.22]],
      aponta:[[.2,1.2],[.36,1.17],[.52,1.27],[.57,1.33],[.55,1.36],[.49,1.33],[.36,1.27],[.26,1.33]],
      cima:[[.21,1.24],[.3,1.38],[.27,1.66],[.29,1.73],[.33,1.72],[.35,1.4],[.29,1.29]]};
    var F={a:['m','solto','dobra'],b:['f','dobra','solto'],c:['m','aponta','solto'],d:['f','solto','solto'],e:['f','aponta','solto']}[t],h=H[F[0]],pts=[];
    function lado(br,s){var l=h.perna.concat(BR[br],h.ombro).map(function(p){return[p[0]*s,p[1]]});return s>0?l:l.reverse()}
    lado(F[1],1).concat(lado(F[2],-1)).forEach(function(p){pts.push(new THREE.Vector2(p[0],p[1]))});
    var s=new THREE.Shape();s.moveTo(pts[0].x,pts[0].y);s.splineThru(pts.slice(1).concat([pts[0].clone()]));
    var y=F[0]==='m'?1.6:1.575,c=new THREE.Shape();
    if(t==='a'||t==='c'||t==='e'){c.moveTo(-.108,y+.03);c.lineTo(-.108,y-.02);c.bezierCurveTo(-.1,y-.13,.1,y-.13,.108,y-.02);c.lineTo(.108,y+.03);c.lineTo(.138,y+.034);c.lineTo(.138,y+.05);c.lineTo(.122,y+.056);c.bezierCurveTo(.12,y+.17,-.12,y+.17,-.125,y+.056);c.lineTo(-.138,y+.05);c.lineTo(-.138,y+.034);c.closePath()}
    else if(t==='b'){c.moveTo(-.115,y-.15);c.bezierCurveTo(-.15,y+.02,-.12,y+.13,0,y+.13);c.bezierCurveTo(.13,y+.13,.13,y-.02,.115,y-.13);c.bezierCurveTo(.05,y-.1,-.05,y-.12,-.115,y-.15)}
    else c.absarc(0,y,.106,0,Math.PI*2,false);
    return new THREE.ExtrudeGeometry([s,c],{depth:.05,bevelEnabled:false,curveSegments:5})}
  var geoG={a:silhueta('a'),b:silhueta('b'),c:silhueta('c'),d:silhueta('d'),e:silhueta('e')},matG=new THREE.MeshLambertMaterial({color:0xffffff}),matL=new THREE.LineBasicMaterial({transparent:true,opacity:.55});
  var bordas={};Object.keys(geoG).forEach(function(k){bordas[k]=new THREE.EdgesGeometry(geoG[k],30)});
  function pessoa(t,x,y,z,ry,esc){var g=new THREE.Group(),m=new THREE.Mesh(geoG[t],matG);m.castShadow=m.receiveShadow=true;g.add(m,new THREE.LineSegments(bordas[t],matL));g.position.set(x,y,z);g.rotation.y=ry||0;g.scale.setScalar(esc||.72);return g}

  /* terreno: folhas de papel empilhadas, em curva de nível */
  var matT=new THREE.MeshLambertMaterial({color:0xffffff});
  function folha(pts,y,h){var s=new THREE.Shape();pts.forEach(function(p,i){if(!i)s.moveTo(p[0],p[1]);else if(p.length===2)s.lineTo(p[0],p[1]);else s.bezierCurveTo(p[0],p[1],p[2],p[3],p[4],p[5])});s.closePath();var g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:22});g.rotateX(-Math.PI/2);var m=new THREE.Mesh(g,matT);m.position.y=y;m.castShadow=m.receiveShadow=true;m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,32),matL));return m}
  function terreno(){var g=new THREE.Group(),a=7.7,b=6;g.add(folha([[-a,-b],[a,-b],[a,b],[-a,b]],-.62,.3));g.add(folha([[-a,-b],[a,-b],[a,b],[-a,b]],-.32,.3));
    g.add(folha([[a,b],[a,-1.6],[a-1.6,-.4,a-1.4,2,a-2.1,3.2],[a-3,4.4,1.4,4.2,.4,b]],-.02,.24));g.add(folha([[a,b],[a,.6],[a-1,1.4,a-.9,2.8,a-1.4,4],[a-2,5.2,3.4,5,2.7,b]],.22,.24));g.add(folha([[a,b],[a,2.8],[a-.6,3.4,a-.5,4.2,a-.9,5],[a-1.3,5.7,5.6,5.8,5,b]],.46,.24));
    var eixo=[];for(var i=0;i<5;i++)eixo.push((i-2)*V,0,-5.4,(i-2)*V,0,4.6);for(i=0;i<4;i++)eixo.push(-6.2,0,(i-1.5)*V,5.6,0,(i-1.5)*V);var ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(eixo,3));var l=new THREE.LineSegments(ge,matE);l.position.y=.004;g.add(l);
    [[7,.7,-5.6,1],[6.2,.7,-4.8,.7],[-7.2,0,5.4,.9],[6.9,.7,-3.6,.8],[-7.4,0,3.6,.65]].forEach(function(t){g.add(arvore(t[0],t[1]-0,t[2],t[3]))});return g}
  var matE=new THREE.LineBasicMaterial({color:0xe8811f,transparent:true,opacity:.75}),gBola=new THREE.SphereGeometry(.62,20,14),gTr=new THREE.CylinderGeometry(.035,.035,1,6);
  function arvore(x,y,z,e){var g=new THREE.Group(),b=new THREE.Mesh(gBola,matT),t=new THREE.Mesh(gTr,matT);b.position.y=1.35;t.position.y=.45;b.castShadow=b.receiveShadow=true;g.add(b,t);g.position.set(x,y,z);g.scale.setScalar(e);return g}

  /* ---------- montagem dos quatro grupos ---------- */
  var grupos={};function grupo(nome){var g=new THREE.Group(),d=new THREE.Group();g.add(d);cena.add(g);g.visible=false;grupos[nome]={g:g,d:d};return d}
  var itP=predio(),mP=malha(itP),gP=grupo('main');mP.instanceMatrix.setUsage(THREE.DynamicDrawUsage);var chao=terreno();gP.add(chao,mP);
  /* fantasma: o contorno do que ainda vai existir */
  var fan=[];[[0,0,0,8.8,2*HA,6.6],[1.1,2*HA,0,6.6,HA,6.6],[2.2,3*HA,-1.1,4.4,HA,4.4]].forEach(function(b){var g=new THREE.EdgesGeometry(new THREE.BoxGeometry(b[3],b[4],b[5]));g.translate(b[0],b[1]+b[4]/2,b[2]);var p=g.attributes.position.array;for(var i=0;i<p.length;i++)fan.push(p[i]);for(i=1;i<b[4]/HA;i++){var y=b[1]+i*HA,w=b[3]/2,d=b[5]/2;fan.push(-w+b[0],y,d+b[2],w+b[0],y,d+b[2],w+b[0],y,d+b[2],w+b[0],y,-d+b[2])}});
  var gf=new THREE.BufferGeometry();gf.setAttribute('position',new THREE.Float32BufferAttribute(fan,3));var matF=new THREE.LineDashedMaterial({dashSize:.24,gapSize:.17,transparent:true,opacity:0}),fant=new THREE.LineSegments(gf,matF);fant.computeLineDistances();gP.add(fant);
  /* pessoas do prédio: nas lajes e no chão */
  var povo=[['a',-2.6,0,2.2,.3,0],['b',-1.9,0,2.5,-.3,0],['c',.6,0,2.4,0,0],['d',-3.2,1,1.9,.2,1],['a',.4,1,2.2,-.5,1],['c',2.6,1,2.3,.4,1],['b',-.4,2,2,.2,2],['d',2.2,2,2.4,-.3,2],['a',3.4,3,.6,.3,3],['c',-6.6,0,1.6,.6,0],['b',5.4,0,-3.6,-.5,0]].map(function(p){var o=pessoa(p[0],p[1],0,p[3],p[4]);o.an=p[2];o.fora=Math.abs(p[1])>5;gP.add(o);return o});
  var gPq=grupo('pequeno'),mPq=malha(volumes('pequeno'));gPq.add(mPq,folha([[-3.2,-2.6],[3.8,-2.6],[3.8,2.6],[-3.2,2.6]],-.3,.3),arvore(-2.5,0,1.7,.75),pessoa('b',2.3,.05,1.9,.3,.66));
  var gVa=grupo('varios'),mVa=malha(volumes('varios'));gVa.add(mVa,folha([[-6.4,-5],[7,-5],[7,5],[-6.4,5]],-.3,.3),arvore(-5.6,0,.4,.6),arvore(-1.2,0,-4.2,.6),arvore(6.2,0,1.6,.7),arvore(1.9,0,4.3,.55),pessoa('a',-.9,0,4,.3,.5),pessoa('d',5.6,0,3.4,-.3,.5));
  [[mPq],[mVa]].forEach(function(m){m=m[0];var l=m===mPq?volumes('pequeno'):volumes('varios');l.forEach(function(o,i){E.set(0,0,o.rz||0);Q.setFromEuler(E);m.setMatrixAt(i,M4.compose(P.set(o.x,o.y,o.z),Q,S.set(o.w,o.h,o.d)))})});
  /* gente em pé na mesma laje, para os papéis */
  [['b'],['c'],['d','a','e'],['d','a']].forEach(function(l,i){['g','h'].forEach(function(letra){if(!$('[data-grupo='+letra+i+']').length)return;var gp=grupo(letra+i),laje=folha([[0,-.55],[1,-.55],[1,.55],[0,.55]],-.12,.12);gp.add(laje);gp.laje=laje;gp.gente=l.map(function(t,j){var p=pessoa(t,0,0,0,0,1);p.j=j;gp.add(p);return p})})});

  /* ---------- lista de materiais: cada tipo de peça deitado e arrumado no chão ---------- */
  (function(){var de=function(tp){return itP.filter(function(o){return o.tipo===tp})};
    de('pilar').forEach(function(o,i){o.k=[-10.3+(i%33)*.32,.12,-6.5+Math.floor(i/33)*1.8,1.5708,0]});
    de('par').forEach(function(o,i){var l=[[-9.2,-2.1],[-7,-2.1],[-3.9,-2.1]][i%3];o.k=[l[0],.06+Math.floor(i/3)*.12,l[1],1.5708,o.w<o.d?1.5708:0]});
    de('deg').forEach(function(o,i){o.k=[-1.6+(i%3)*.28,.08+Math.floor(i/3)*.14,-2.3,0,0]});
    de('laje').forEach(function(o,i){o.k=[5.7+i*.12,.1+i*.3,-4+i*.12,0,0]});de('cob').forEach(function(o,i){o.k=[4.2+(i%4)*1.1,1.5+i*.09,-3.4+(i%3)*.5,0,0]});
    de('tubo').forEach(function(o,i){o.k=[-10.3+(i%4)*.2+(o.h>1?0:3.4+Math.floor(i/8)*1.2),.08+(o.h>1?Math.floor(i/4)*.12:(i%8)*.05),o.h>1?-2.1+3.1:.45+(i%8)*.17-.35,o.h>1?1.5708:0,0]});
    var ps={};itP.forEach(function(o){if(o.tipo==='fach')(ps[o.pid]=ps[o.pid]||[]).push(o)});
    Object.keys(ps).forEach(function(k,i){var cp=ps[k],bx=-9.3+(i%10)*2.07,bz=2.55+Math.floor(i/10)*1.62;cp.forEach(function(o){var u=o.nx?1:0,ref=cp.reduce(function(s,z){return s+(u?z.z:z.x)},0)/cp.length,du=(u?o.z:o.x)-ref;o.k=[bx+du,.08,bz+(HA/2-(o.y-Math.floor(o.an)*HA)),1.5708,u?1.5708:0]})})})();

  /* ---------- estados: um por lugar da página ---------- */
  var g=Math.PI/180,EST={
    abre:{yaw:-37,pi:22,A:.8,E:0,D:0,F:0,P:0,K:0,S:0,gr:1,fan:0,sol:40,alt:15.8,lar:19,cy:5.1,luz:.4},
    cliente:{yaw:-16,pi:12,A:1,E:0,D:1,F:0,P:0,K:0,S:0,gr:0,fan:0,sol:28,alt:10.6,lar:17.6,cy:3,luz:1},
    etapas:{yaw:-37,pi:22,A:1,E:1,D:0,F:0,P:0,K:0,S:0,gr:0,fan:0,sol:40,alt:25,lar:17.5,cy:9.6,luz:.3},
    dia:{yaw:-32,pi:34,A:1,E:0,D:0,F:1,P:0,K:0,S:0,gr:0,fan:0,sol:95,alt:16.6,lar:18.5,cy:5,luz:.2},
    conferir:{yaw:-52,pi:18,A:1,E:0,D:0,F:0,P:1,K:0,S:0,gr:0,fan:0,sol:20,alt:12,lar:19,cy:3.6,luz:.3},
    contas:{yaw:-20,pi:57,A:1,E:0,D:0,F:0,P:0,K:1,S:0,gr:0,fan:0,sol:40,alt:21,lar:25.5,cy:0,luz:0},
    equipe:{yaw:-28,pi:17,A:1,E:0,D:1,F:0,P:0,K:0,S:1,gr:0,fan:0,sol:50,alt:17,lar:18.5,cy:5.6,luz:.6},
    plano:{yaw:-37,pi:25,A:1,E:0,D:0,F:0,P:0,K:0,S:0,gr:0,fan:0,sol:40,alt:11.8,lar:17,cy:3,luz:.5},
    lote:{yaw:-30,pi:22,A:0,E:0,D:0,F:0,P:0,K:0,S:0,gr:1,fan:1,sol:40,alt:14,lar:18.5,cy:4.4,luz:0}};
  var palcos=$('[data-palco]').filter(function(e){return e.dataset.grupo==='main'}),outros=$('[data-palco]').filter(function(e){return e.dataset.grupo!=='main'});
  var W=0,H=0,dpr=Math.min(devicePixelRatio||1,cel?1.6:1.75),st=Object.assign({},EST.abre),mont=parado?1:0,ini=0,girar=0,girAlvo=0,dirX=B.rtl?-1:1;
  function medir(){W=raiz.clientWidth;H=innerHeight;R.setPixelRatio(dpr);R.setSize(W,H,false);U.uDpr.value=dpr;cam.left=-W/2;cam.right=W/2;cam.top=H/2;cam.bottom=-H/2;cam.updateProjectionMatrix();var m=Math.max(W,H)*.75,c=sol.shadow.camera;c.left=-m;c.right=m;c.top=m;c.bottom=-m;c.near=1;c.far=6000;c.updateProjectionMatrix();acorda()}
  var noite=0;function tema(){var e=raiz.getAttribute('data-theme')==='dark';U.uTraco.value.set(e?0x0a1725:0x0f3a63);U.uForca.value=e?.62:.5;noite=e?1:0;ceu.intensity=e?.95:1.75;ceu.color.set(e?0x9fc0e6:0xffffff);ceu.groundColor.set(e?0x16283c:0xb9c4cf);sol.intensity=e?.85:2.1;sol.color.set(e?0xbfd6f2:0xffffff);matL.color.set(e?0x0a1725:0x0f3a63);matF.color.set(e?0xf2953a:0x0f3a63);matE.color.set(e?0xf2953a:0xe8811f);acorda()}
  B.tema=tema;

  /* onde a maquete está: entre dois lugares da página */
  function lugar(e){var r=e.getBoundingClientRect();return{x:r.left+r.width/2-W/2,y:H/2-(r.top+r.height/2),w:r.width,h:r.height,top:r.top,bot:r.bottom}}
  var CH=['yaw','pi','A','E','D','F','P','K','S','gr','fan','sol','alt','lar','cy','luz'];
  /* A maquete nunca passa por cima de texto. Entre lugares vizinhos (as partes dos recursos) ela viaja direto. Entre lugares
     longe um do outro há texto no caminho: ela só fica grande dentro dos dois lugares e encolhe na saída. Da abertura para o
     cliente, no computador, sobra um vão entre o título e o texto: ela atravessa por ele, pequena, por trás dos quatro
     campos. Sem vão (celular e tela estreita), ela some na saída e cresce na chegada, já aberta. */
  var titulo=$('#cliente .cab h2')[0],texto=$('#cliente .cab .txt')[0];
  function vao(){if(!titulo||W<=820)return null;var r=document.createRange();r.selectNodeContents(titulo);var a=r.getBoundingClientRect(),b=texto.getBoundingClientRect(),e=B.rtl?b.right:a.right,d=B.rtl?a.left:b.left;return d-e>130?{x:(e+d)/2-W/2,w:(d-e)*.82}:null}
  function alvo(){var i=0,n=palcos.length,L=palcos.map(lugar),coluna=W<=820;
    for(;i<n-1;i++){var a=L[i],b=L[i+1],longe=b.top-a.bot>H*.2,v=longe&&palcos[i].dataset.palco==='abre'?vao():null;
      var c=longe&&!v?b.top:palcos[i+1].closest('[data-cap]').getBoundingClientRect().top,ini=H*(longe&&!v?1.02:v?.7:coluna?.6:.86),fi=H*(longe&&!v?.36:v?.16:coluna?.14:.3);
      if(c>ini)break;
      if(c>fi){var u=prende((ini-c)/(ini-fi),0,1),t=suave(u);if(parado)u=t=t>.5?1:0;
        if(!longe)return{i:i,t:t,l:{x:mist(a.x,b.x,t),y:mist(a.y,b.y,t),w:mist(a.w,b.w,t),h:mist(a.h,b.h,t)},k:1};
        var ya=(a.top+a.bot)/2,yb=(b.top+b.bot)/2,y=mist(ya,yb,t),naB=y>b.top,naA=y<a.bot,fg=u>.98?0:44*(1-u),kA=prende((a.bot-y)/(a.h/2),0,1),kB=prende((y-b.top-fg)/(b.h/2),0,1),lg=naB||!naA&&t>.5?b:a,min=v?Math.min(1,v.w/Math.min(lg.w,lg.h*1.3)):0,x;
        if(v)x=naA?mist(v.x,a.x,suave(kA)):naB?mist(v.x,b.x,suave(kB)):v.x;else x=lg.x;
        return{i:i,t:suave(prende(u*1.25-.25,0,1)),l:{x:x,y:H/2-y,w:lg.w,h:lg.h},k:Math.max(.0001,min,naA?kA:naB?kB:0)}}}
    return{i:i,t:0,l:L[i],k:1}}

  var ex=[0,5.6,10.6,14.2,0];
  function montar(s,agora){var i,o,n=itP.length;var aG=s.gr,giro=-.62+Math.sin(agora*.22)*.07*(parado?0:1)+(1-s.A)*.5,cg=Math.cos(giro),sg=Math.sin(giro),gx=-6.1,gz=-3.6;
    for(i=0;i<n;i++){o=itP[i];var x=o.x,y=o.y,z=o.z,rx=o.rx||0,ry=0,rz=o.rz||0,k=1;
      if(o.cam===4){if(aG<.02){k=.0001}else{var sobe=(1-suave(aG))*-13;if(o.tipo==='lanca'){var lx=o.x,lz=o.z;if(o.cabo===2)y+=(1-s.A)*-3.2+Math.sin(agora*.6)*.06*(parado?0:1);if(o.cabo===1){var des=(1-s.A)*3.2;S.y=0;y-=des/2;o._h=o.h+des}x=gx+lx*cg+lz*sg;z=gz-lx*sg+lz*cg;ry=giro}y+=sobe;if(sobe<-12.9)k=.0001}}
      else{
        var ad=o.an>=1?Math.floor(o.an):0;
        y+=ex[o.cam]*s.E;                                   /* camadas abertas */
        if(s.F>0&&(o.an>1||(o.cam===3)))y+=s.F*(o.an>=1.5||o.cam===3?6.2:0);  /* levanta o que está em cima do 2º andar */
        if(s.S>0)y+=s.S*ad*1.45;                            /* andares separados */
        if(o.tipo==='fach'){var fo=s.P*(.75+((o.pid*37)%7)*.05);if(o.pid===2)fo+=s.P*1.7;x+=o.nx*fo;z+=o.nz*fo;if(s.D>0&&o.nz===1&&(s.S>.01||o.an<3))y+=s.D*(o.an===3?0:0),k=1-s.D*.9999*(o.nz===1?1:0)}
        /* montagem: as peças chegam de cima, de baixo para cima no prédio */
        var od=(ad*.72+o.cam*.5+(o.ordem%23)/60+(o.x>1&&o.z<0?.5:0)+(o.cam>1?.25:0))/4.6,pr=prende((s.A*1.28-od)/.26,0,1);if(pr<1){var q2=1-sai(pr);y+=q2*4.2;if(pr<=.02)k=.0001;else k*=Math.min(1,.35+pr*1.4)}
        if(s.K>0&&o.k){var at=prende(s.K*1.5-((o.ordem*13)%50)/100,0,1);at=suave(at);var arco=Math.sin(at*Math.PI)*2.4;x=mist(x,o.k[0],at);y=mist(y,o.k[1],at)+arco;z=mist(z,o.k[2],at);rx=o.k[3]*at;ry=o.k[4]*at}
      }
      if(rx||ry||rz){E.set(rx,ry,rz,'YXZ');if(o.k&&s.K>0){QA.setFromAxisAngle(XV,rx);QB.setFromAxisAngle(UM,ry);Q.copy(QA).multiply(QB)}else Q.setFromEuler(E)}else Q.identity();
      mP.setMatrixAt(i,M4.compose(P.set(x,y,z),Q,S.set(o.w*k,(o._h||o.h)*k,o.d*k)))}
    mP.instanceMatrix.needsUpdate=true;
    povo.forEach(function(p){var v=p.fora?1:Math.max(s.D,s.F,s.S);v*=1-s.K;p.visible=v>.35&&(p.fora||s.F<.3||p.an<2)&&(s.A>.5||p.fora);p.position.y=p.an*HA+.02+s.S*p.an*1.45});
    matF.opacity=s.fan*.95;fant.visible=s.fan>.02;chao.visible=s.K<.5;chao.position.y=-s.K*3}
  /* vistoria: um risco laranja confere os painéis um a um; um deles está fora do lugar */
  var ultVis=-1;function vistoria(p,t){var pos=p>.5?Math.floor((parado?9:t*3.2)%46):-1;if(pos===ultVis)return;ultVis=pos;itP.forEach(function(o,i){if(o.tipo!=='fach'||o.cor!=='parede')return;var fora=o.pid===2&&p>.5;C.set(fora?COR.laranja:COR.parede);mP.setColorAt(i,C)});mP.instanceColor.needsUpdate=true}

  var CR=new THREE.Vector3(),CU=new THREE.Vector3(),CF=new THREE.Vector3();
  function por(gr,l,alt,lar,cy,yaw){var s=Math.min(l.h/alt,l.w/lar);gr.g.visible=l.y<H*.5+l.h&&l.y>-H*.5-l.h;gr.g.position.copy(CR).multiplyScalar(l.x).addScaledVector(CU,l.y);gr.g.scale.setScalar(s);gr.g.rotation.y=yaw;gr.d.position.y=-cy;return s}
  var ligado=false,ult=0,medias=[],folga=0,sY=-1,tempo=0,al=0;
  function quadro(t){if(document.hidden){ligado=false;return}var dt=Math.min(.05,(t-ult)/1000);var bruto=t-ult;ult=t;tempo+=dt;
    if(mont<1){ini+=dt;mont=prende(ini/2.6,0,1)}
    var a=alvo(),e0=EST[palcos[a.i].dataset.palco],e1=EST[(palcos[a.i+1]||palcos[a.i]).dataset.palco],des={};
    CH.forEach(function(c){des[c]=mist(e0[c],e1[c],a.t)});if(cel&&a.i===0&&a.t<1){des.lar*=1.06;des.alt*=1.1}if(cel&&a.i>1&&a.i<7){des.alt*=1.1;des.lar*=1.04}
    if(a.i===0&&mont<1)des.A=Math.min(des.A,e0.A*sai(mont));
    /* no diário, o sol anda com a rolagem: a sombra passa de um lado para o outro */
    var pd=palcos[a.i].dataset.palco==='dia'&&a.t===0?prende(-palcos[a.i].closest('[data-cap]').getBoundingClientRect().top/(H*.6)+.5,0,1):null;if(pd!==null)des.sol=mist(95,-40,pd);
    var f=parado?1:1-Math.exp(-11*dt);var mexe=0;CH.forEach(function(c){var d=des[c]-st[c];if(Math.abs(d)>1e-3)mexe=1;st[c]+=d*f});if(mont<1&&a.i===0)st.A=des.A;
    girar+=(girAlvo-girar)*(parado?1:1-Math.exp(-5*dt));
    var pit=st.pi*g;CF.set(0,Math.sin(pit),Math.cos(pit));cam.position.copy(CF).multiplyScalar(3000);cam.up.set(0,1,0);cam.lookAt(0,0,0);cam.updateMatrixWorld();CR.set(1,0,0).applyQuaternion(cam.quaternion);CU.set(0,1,0).applyQuaternion(cam.quaternion);
    var az=st.sol*g;sol.position.set(Math.sin(az)*1700,1750,Math.cos(az)*1500);
    var ap=W<=820&&a.i>1&&a.i<7?.93:1;por(grupos.main,a.l,st.alt/a.k/ap,st.lar/a.k/ap,st.cy,(st.yaw*g+girar)*dirX);
    U.uNoite.value=grupos.main.g.visible?noite*(1-st.K):noite;if(grupos.main.g.visible){montar(st,tempo);vistoria(st.P,tempo)}
    outros.forEach(function(e){var k=lugar(e),n=e.dataset.grupo;if(n==='pequeno')por(grupos.pequeno,k,6.4,9.2,.9,(-37*g+girar)*dirX);else if(n==='varios')por(grupos.varios,k,12.4,16.4,2.3,(-37*g+girar)*dirX);else arrumaGente(n,k)});
    R.render(cena,cam);
    if(!teste&&!parado&&bruto<300){medias.push(bruto);if(medias.length>50){medias.sort(function(x,y){return x-y});var m=medias[25];medias=[];if(m>21){if(dpr>1){dpr=Math.max(1,dpr-.35);medir()}else if(!al){al=1;R.shadowMap.autoUpdate=false}}}}
    if(scrollY!==sY){sY=scrollY;folga=4}
    var viva=!parado&&(mont<1||mexe||Math.abs(girAlvo-girar)>.002||(grupos.main.g.visible&&(st.gr>.5||st.P>.5)));
    if(viva||folga-->0)requestAnimationFrame(quadro);else ligado=false}
  function acorda(){folga=4;if(!ligado&&!document.hidden){ligado=true;ult=performance.now();requestAnimationFrame(quadro)}}

  /* papéis: cada um na sua laje, em cima do seu texto */
  function arrumaGente(n,k){var gr=grupos[n],s=k.h/1.98,w=k.w/s;gr.g.visible=k.y<H*.5+k.h&&k.y>-H*.5-k.h;gr.g.position.copy(CR).multiplyScalar(k.x).addScaledVector(CU,k.y);gr.g.scale.setScalar(s);gr.sobe=(gr.sobe||0)+((gr.quer||0)-(gr.sobe||0))*(parado?1:.16);if(Math.abs((gr.quer||0)-gr.sobe)>.002)folga=Math.max(folga,2);gr.d.position.y=-.8+gr.sobe*.09;gr.d.laje.scale.x=w;gr.d.laje.position.x=-w/2;gr.d.gente.forEach(function(p,j){p.position.x=(-w/2+.4+j*Math.min(.6,(w-.95)/Math.max(1,gr.d.gente.length-1)))*dirX;p.position.z=.16-j*.2;p.rotation.y=(.2-j*.14)*dirX+girar*.8})}

  if(!parado&&matchMedia('(hover:hover) and (pointer:fine)').matches)addEventListener('pointermove',function(e){girAlvo=(e.clientX/innerWidth-.5)*.22;acorda()},{passive:true});
  addEventListener('scroll',acorda,{passive:true});addEventListener('resize',medir);document.addEventListener('visibilitychange',acorda);if('ResizeObserver'in window)new ResizeObserver(medir).observe(document.body);
  $('.papel').forEach(function(p){var e=$('[data-grupo]',p)[0],gr=e&&grupos[e.dataset.grupo];if(!gr)return;p.addEventListener('pointerenter',function(){gr.quer=1;acorda()});p.addEventListener('pointerleave',function(){gr.quer=0;acorda()})});
  tela.addEventListener('webglcontextlost',function(e){e.preventDefault();raiz.classList.remove('com-3d');B.tema=reserva;reserva()});
  window.Maquete={st:st,r:R,quadro:quadro,ir:function(){mont=1;Object.assign(st,EST.abre)}};
  $('.passo').forEach(function(p){p.dataset.vivo=1});
  tema();medir();
})();
