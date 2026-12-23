import { BoxGeometry, BufferGeometry, CanvasTexture, CapsuleGeometry, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DynamicDrawUsage, EdgesGeometry, Euler, ExtrudeGeometry, Float32BufferAttribute, Group, HemisphereLight, InstancedBufferAttribute, InstancedMesh, LatheGeometry, LineBasicMaterial, LineDashedMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, OrthographicCamera, PCFSoftShadowMap, Quaternion, Scene, Shape, SphereGeometry, SplineCurve, Vector2, Vector3, WebGLRenderer } from "three";

// A maquete branca do site: uma malha só de caixas (com o traço de borda no shader), gente e árvores lisas e o terreno em
// folhas. Câmera sem perspectiva, como desenho técnico. Sem material, sem país, sem palavra.
//
// Onde ela mora: cada lugar da página (Maquete.jsx) tem a PRÓPRIA tela, no fluxo da página. Quem move a tela na rolagem é
// o navegador; aqui só se desenha o que é de dentro (a montagem, a grua, as camadas). Um desenhista só, fora da página
// (WebGL), desenha e copia para a tela do lugar. O tamanho é medido uma vez por largura: a barra do navegador do celular,
// que muda a altura da janela no meio da rolagem, não mexe em nada (era o que tremia no iPhone). A luz é uma só, parada.
//
// As maquetes pequenas e a do fim giram em torno de si mesmas com a rolagem (GIRO; pedido do Francis, 23/12/2026): uma volta
// inteira enquanto o lugar cruza a tela, mais devagar perto do meio, onde ficam no ângulo de leitura (EST). O giro é função só
// da posição, com um amortecimento curto: descer e subir passam pelos mesmos ângulos. Nada disso mexe no lugar nem no
// tamanho da tela. Só o que está à vista é desenhado.
//
// Este arquivo e o three.js só são baixados depois de a página aparecer.
function iniciarMaquete(lugares) {
  var raiz = document.documentElement, cel = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches, g = Math.PI / 180;
  var R = new WebGLRenderer({ antialias: true, alpha: true, stencil: false, powerPreference: "high-performance" });
  var prende = function(x, a, b) {
    return x < a ? a : x > b ? b : x;
  }, mist = function(a, b, t) {
    return a + (b - a) * t;
  }, suave = function(t) {
    t = prende(t, 0, 1);
    return t * t * (3 - 2 * t);
  }, sai = function(t) {
    return 1 - Math.pow(1 - prende(t, 0, 1), 3);
  }, parado = false;
  var cena = new Scene(), cam = new OrthographicCamera(-1, 1, 1, -1, 1, 400);
  R.shadowMap.enabled = true;
  R.shadowMap.type = PCFSoftShadowMap;
  R.shadowMap.autoUpdate = false;
  R.setClearColor(0, 0);
  var ceu = new HemisphereLight(16777215, 12174543, 1.75), sol = new DirectionalLight(16777215, 2.1), SOL = [40 * g, 49 * g];
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(cel ? 1536 : 2048);
  sol.shadow.normalBias = 0.03;
  sol.shadow.bias = -4e-4;
  sol.shadow.radius = cel ? 2.5 : 3.5;
  cena.add(ceu, sol, sol.target);
  // a mesma luz com a sombra na medida das maquetes pequenas: uma das duas acesa por vez
  var solP = new DirectionalLight(16777215, 2.1);
  solP.castShadow = true;
  solP.shadow.mapSize.setScalar(cel ? 640 : 1024);
  solP.shadow.normalBias = 0.05;
  solP.shadow.bias = -6e-4;
  solP.shadow.radius = 1.6;
  solP.visible = false;
  cena.add(solP, solP.target);
  sol.position.set(Math.sin(SOL[0]) * Math.cos(SOL[1]), Math.sin(SOL[1]), Math.cos(SOL[0]) * Math.cos(SOL[1])).multiplyScalar(70);
  [sol, solP].forEach(function(l) {
    var c = l.shadow.camera;
    c.left = c.bottom = -19;
    c.right = c.top = 19;
    c.near = 1;
    c.far = 150;
    c.updateProjectionMatrix();
  });
  solP.position.copy(sol.position);
  // material das caixas: borda de 1 px desenhada no shader; janelas acendem no tema escuro
  var U = { uTraco: { value: new Color() }, uForca: { value: 0.5 }, uNoite: { value: 0 }, uDpr: { value: 1 } };
  function comTraco(m) {
    m.onBeforeCompile = function(s) {
      Object.assign(s.uniforms, U);
      s.vertexShader = "attribute float aLuz;varying float vLuz;varying vec2 vB;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvB=uv;vLuz=aLuz;");
      s.fragmentShader = "uniform vec3 uTraco;uniform float uForca,uNoite,uDpr;varying float vLuz;varying vec2 vB;\n" + s.fragmentShader.replace("#include <dithering_fragment>", "vec2 bd=min(vB,1.-vB)/max(fwidth(vB),vec2(1e-5));float tr=1.-smoothstep(uDpr*.55,uDpr*1.25,min(bd.x,bd.y));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.8,.47),max(vLuz,0.)*uNoite*.92);if(vLuz<-.5&&vLuz>-1.5)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.91,.505,.12),.62);if(vLuz<-1.5&&uNoite>.0)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.6,.7,.8),.55);gl_FragColor.rgb=mix(gl_FragColor.rgb,uTraco,tr*uForca*(vLuz>-.5?1.:vLuz<-1.5&&uNoite<.01?1.:0.));\n#include <dithering_fragment>");
    };
    return m;
  }
  var COR = { parede: 16777215, laje: 15856886, pilar: 15133680, vidro: 12834534, interno: 16448508, laranja: 15237407, azul: 3107491, base: 16185336, ferro: 13621472 };
  // ---------- um modelo = lista de caixas {x,y,z,w,h,d,cor,cam,ordem,...} numa malha instanciada ----------
  var M4 = new Matrix4(), P = new Vector3(), Q = new Quaternion(), E = new Euler(), S = new Vector3(), C = new Color(), UM = new Vector3(0, 1, 0), XV = new Vector3(1, 0, 0), QA = new Quaternion(), QB = new Quaternion();
  var cubo = new BoxGeometry(1, 1, 1);
  function malha(itens) {
    var g2 = cubo.clone(), n = itens.length, luz = new Float32Array(n);
    itens.forEach(function(o, i) {
      luz[i] = o.cor === "laranja" ? -1 : o.cor === "ferro" ? -2 : o.luz || 0;
    });
    g2.setAttribute("aLuz", new InstancedBufferAttribute(luz, 1));
    var m = new InstancedMesh(g2, comTraco(new MeshLambertMaterial()), n);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    itens.forEach(function(o, i) {
      m.setColorAt(i, C.set(COR[o.cor]));
    });
    return m;
  }
  var HA = 1.62, V = 2.2;
  function predio() {
    var L2 = [], ordem = 0;
    function cx(cam2, cor, x, y2, z, w, h, d, o) {
      o = o || {};
      L2.push(Object.assign({ cam: cam2, cor, x, y: y2, z, w, h, d, ordem: ordem++ }, o));
      return L2[L2.length - 1];
    }
    var X = function(i2) {
      return (i2 - 2) * V;
    }, Z = function(k2) {
      return (k2 - 1.5) * V;
    };
    // quais vãos existem em cada andar
    var pav = [[0, 4, 0, 3], [0, 4, 0, 3], [1, 4, 0, 3], [2, 4, 0, 2]];
    for (var a = 0; a < 4; a++) {
      var p = pav[a], y = a * HA, fw = (p[1] - p[0]) * V, fd = (p[3] - p[2]) * V, mx = (X(p[0]) + X(p[1])) / 2, mz = (Z(p[2]) + Z(p[3])) / 2;
      for (var i = p[0]; i <= p[1]; i++) for (var k = p[2]; k <= p[3]; k++) cx(0, "pilar", X(i) * 0.985, y + HA / 2, Z(k) * 0.985, 0.2, HA - 0.16, 0.2, { an: a, tipo: "pilar" });
      cx(0, "laje", mx, y + HA - 0.07, mz, fw + 0.34, 0.16, fd + 0.34, { an: a + 0.5, tipo: "laje" });
      // divisórias e escada
      cx(1, "interno", X(p[0] + 1), y + HA / 2 - 0.05, mz - 0.4, 0.09, HA - 0.24, fd * 0.55, { an: a, tipo: "par" });
      cx(1, "interno", X(p[1] - 1), y + HA / 2 - 0.05, mz + 0.5, 0.09, HA - 0.24, fd * 0.5, { an: a, tipo: "par" });
      cx(1, "interno", mx + 0.3, y + HA / 2 - 0.05, mz - 0.3, fw * 0.5, HA - 0.24, 0.09, { an: a, tipo: "par" });
      if (a < 3) for (var e = 0; e < 7; e++) cx(1, "laje", X(3) + 0.35 + e * 0.2, y + 0.1 + e * 0.215, Z(1) + 0.55, 0.2, 0.12, 0.7, { an: a, tipo: "deg" });
      // instalações: a prumada e os ramais, em laranja e azul
      cx(1, "laranja", X(3) - 0.35, y + HA / 2, Z(1) + 0.2, 0.1, HA, 0.1, { an: a, tipo: "tubo" });
      cx(1, "azul", X(3) - 0.6, y + HA / 2, Z(1) + 0.2, 0.1, HA, 0.1, { an: a, tipo: "tubo" });
      cx(1, "laranja", mx, y + HA - 0.32, Z(1) + 0.2, fw * 0.84, 0.09, 0.09, { an: a, tipo: "tubo" });
      cx(1, "azul", mx - 0.2, y + HA - 0.32, Z(1) - 0.15, fw * 0.7, 0.08, 0.08, { an: a, tipo: "tubo" });
      // fachada: cada vão é um painel (peitoril, verga, dois lados e o vidro)
      var lados = [];
      for (i = p[0]; i < p[1]; i++) {
        lados.push([X(i) + V / 2, Z(p[3]), 0, 1]);
        lados.push([X(i) + V / 2, Z(p[2]), 0, -1]);
      }
      for (k = p[2]; k < p[3]; k++) {
        lados.push([X(p[1]), Z(k) + V / 2, 1, 1]);
        lados.push([X(p[0]), Z(k) + V / 2, 1, -1]);
      }
      lados.forEach(function(l, n) {
        var g2 = { an: a, tipo: "fach", nx: l[2] ? l[3] : 0, nz: l[2] ? 0 : l[3], pid: a * 100 + n }, ox = l[0] + g2.nx * 0.17, oz = l[1] + g2.nz * 0.17, larga = (n + a) % 3 === 0;
        var bl = function(cor, du, yy2, lu, hh, esp, luz) {
          cx(2, cor, ox + (l[2] ? 0 : du), y + yy2, oz + (l[2] ? du : 0), l[2] ? esp : lu, hh, l[2] ? lu : esp, Object.assign({ luz: luz || 0 }, g2));
        };
        var pe = a === 0 ? 0.1 : larga ? 0.18 : 0.46, ve = 0.26, jan = HA - pe - ve;
        bl("parede", 0, pe / 2, V - 0.03, pe, 0.13);
        bl("parede", 0, HA - ve / 2, V - 0.03, ve, 0.13);
        var ls = larga || a === 0 ? 0.16 : 0.5;
        bl("parede", -V / 2 + ls / 2 + 0.015, pe + jan / 2, ls, jan, 0.13);
        bl("parede", V / 2 - ls / 2 - 0.015, pe + jan / 2, ls, jan, 0.13);
        bl("vidro", 0, pe + jan / 2, V - 2 * ls - 0.03, jan, 0.05, 1);
        if (larga || a === 0) bl("parede", 0, pe + jan / 2, 0.06, jan, 0.1);
      });
      if (a === 3) {
        cx(3, "laje", mx, 4 * HA + 0.07, mz, fw + 0.42, 0.14, fd + 0.42, { an: 4, tipo: "cob" });
        [[mx, mz + fd / 2 + 0.13, fw + 0.42, 0.1], [mx, mz - fd / 2 - 0.13, fw + 0.42, 0.1], [mx + fw / 2 + 0.13, mz, 0.1, fd + 0.3], [mx - fw / 2 - 0.13, mz, 0.1, fd + 0.3]].forEach(function(b) {
          cx(3, "parede", b[0], 4 * HA + 0.26, b[1], b[2], 0.3, b[3], { an: 4, tipo: "cob" });
        });
        cx(3, "interno", X(3) + 0.3, 4 * HA + 0.5, Z(1) - 0.3, 1.5, 0.8, 1.1, { an: 4, tipo: "cob" });
        for (var s = 0; s < 4; s++) cx(3, "azul", X(2) + 0.55 + s * 0.36, 4 * HA + 0.27, Z(1) + 0.95, 0.3, 0.05, 0.9, { an: 4, tipo: "cob" });
        // guarda-corpo dos terraços
        cx(3, "laje", X(0.5), 2 * HA + 0.05, 0, V, 0.06, 6.7, { an: 2, tipo: "cob" });
        cx(3, "laje", X(3), 3 * HA + 0.05, Z(2.5), 4.4, 0.06, V, { an: 3, tipo: "cob" });
        // em volta de todos os lados abertos: a maquete é vista por trás também
        [[2, X(0), 0, 0.05, 6.6], [2, X(0.5), Z(3), V, 0.05], [2, X(0.5), Z(0), V, 0.05], [3, X(1), 0, 0.05, 6.6], [3, X(2.5), Z(3), 3 * V, 0.05], [3, X(1.5), Z(0), V, 0.05], [3, X(4), Z(2.5), 0.05, V]].forEach(function(b) {
          cx(3, "vidro", b[1], b[0] * HA + 0.25, b[2], b[3], 0.36, b[4], { an: b[0], tipo: "cob" });
        });
      }
    }
    // grua: mastro e lança de caixinhas; gira em torno do mastro
    var gx = -6.1, gz = -3.6, topo = 9.4;
    for (var m = 0; m < 13; m++) {
      var yy = m * 0.72 + 0.36;
      [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(function(c) {
        cx(4, "ferro", gx + c[0], yy, gz + c[1], 0.05, 0.72, 0.05, { tipo: "grua" });
      });
      cx(4, "ferro", gx, yy + 0.34, gz + 0.17, 0.36, 0.04, 0.04, { tipo: "grua" });
      cx(4, "ferro", gx, yy + 0.34, gz - 0.17, 0.36, 0.04, 0.04, { tipo: "grua" });
      cx(4, "ferro", gx, yy, gz + 0.17, 0.46, 0.03, 0.03, { tipo: "grua", rz: m % 2 ? 0.95 : -0.95 });
      cx(4, "ferro", gx + 0.17, yy, gz, 0.03, 0.03, 0.46, { tipo: "grua", rx: m % 2 ? 0.95 : -0.95 });
    }
    var G = function(cor, x, y2, z, w, h, d, o) {
      cx(4, cor, x, y2, z, w, h, d, Object.assign({ tipo: "lanca" }, o));
    };
    G("ferro", 4.2, topo, 0.14, 9.6, 0.05, 0.05);
    G("ferro", 4.2, topo, -0.14, 9.6, 0.05, 0.05);
    G("ferro", 3.6, topo + 0.34, 0, 8.4, 0.05, 0.05);
    for (m = 0; m < 16; m++) G("ferro", -0.2 + m * 0.55, topo + 0.17, 0.07, 0.03, 0.42, 0.03, { rz: m % 2 ? 0.7 : -0.7 });
    G("ferro", -1.5, topo, 0, 3, 0.07, 0.34);
    G("pilar", -2.5, topo - 0.25, 0, 0.8, 0.6, 0.5);
    G("ferro", 0, topo + 0.7, 0, 0.07, 1.4, 0.07);
    G("ferro", -1.25, topo + 0.75, 0, 2.8, 0.03, 0.03, { rz: -0.52 });
    G("ferro", 3, topo + 0.86, 0, 6.2, 0.03, 0.03, { rz: -0.17 });
    G("interno", 0.35, topo - 0.32, 0.36, 0.5, 0.55, 0.45);
    G("laranja", 6.4, topo - 1, 0, 0.03, 2, 0.03, { cabo: 1 });
    G("parede", 6.4, topo - 2.4, 0, 2.1, 0.95, 0.12, { cabo: 2 });
    return L2;
  }
  // os outros prédios: o pequeno e o conjunto
  function volumes(tipo) {
    var L2 = [];
    function cx(cor, x, y, z, w, h, d, o) {
      L2.push(Object.assign({ cam: 0, cor, x, y, z, w, h, d, ordem: L2.length }, o || {}));
    }
    function bloco(x, z, nx, nz, n, vv, hh) {
      for (var a = 0; a < n; a++) {
        cx("laje", x, a * hh + hh - 0.04, z, nx * vv + 0.16, 0.08, nz * vv + 0.16);
        cx("interno", x, a * hh + hh / 2, z, nx * vv - 0.2, hh - 0.08, nz * vv - 0.2);
        for (var i2 = 0; i2 < nx; i2++) {
          [1, -1].forEach(function(s) {
            cx("vidro", x + (i2 - (nx - 1) / 2) * vv, a * hh + hh * 0.52, z + s * (nz * vv / 2 - 0.08), vv * 0.66, hh * 0.56, 0.06, { luz: (i2 * 7 + a * 3 + nx) % 3 ? 1 : 0 });
          });
        }
        for (var k = 0; k < nz; k++) {
          [1, -1].forEach(function(s) {
            cx("vidro", x + s * (nx * vv / 2 - 0.08), a * hh + hh * 0.52, z + (k - (nz - 1) / 2) * vv, 0.06, hh * 0.56, vv * 0.66, { luz: (k * 5 + a) % 2 });
          });
        }
      }
      cx("parede", x, n * hh + 0.06, z, nx * vv + 0.16, 0.12, nz * vv + 0.16);
    }
    if (tipo === "pequeno") {
      bloco(0, 0, 2, 2, 1, 1.5, 1.35);
      cx("laje", 2.2, 0.04, 0.6, 1.5, 0.08, 2);
      cx("laje", 2.2, 1.35, 0.6, 1.5, 0.08, 2);
      cx("pilar", 2.85, 0.68, 1.5, 0.09, 1.3, 0.09);
      cx("pilar", 2.85, 0.68, -0.3, 0.09, 1.3, 0.09);
      return L2;
    }
    // vários: torre, lâmina, galpão, pavilhão, escalonado, ponte
    bloco(-3.6, -1.6, 2, 2, 8, 0.95, 0.72);
    bloco(0.3, -2.6, 5, 2, 4, 0.9, 0.78);
    bloco(4.7, -1.2, 2, 3, 6, 0.95, 0.74);
    bloco(-3.4, 2.6, 3, 2, 2, 1, 0.85);
    bloco(3.6, 3.3, 2, 2, 1, 1.3, 1.1);
    cx("interno", 0.3, 0.75, 1.9, 3.4, 1.5, 2.6);
    for (var i = 0; i < 4; i++) cx("parede", -0.97 + i * 0.85, 1.62, 1.9, 0.8, 0.24, 2.7, { rz: 0.16 });
    for (i = 0; i < 3; i++) cx("vidro", -0.8 + i * 1.1, 0.6, 3.21, 0.8, 1, 0.06, { luz: 1 });
    return L2;
  }
  // gente de maquete: uma figura só, neutra (cabeça redonda, corpo liso, sem rosto, cabelo nem roupa). O que muda é o que
  // ela traz: capacete, prancheta, rolo de projeto, celular.
  var matL = new LineBasicMaterial({ transparent: true, opacity: 0.55 }), matP = new MeshLambertMaterial({ color: 16777215 }), matO = new MeshLambertMaterial({ color: 15237407 }), matA = new MeshLambertMaterial({ color: 3107491 });
  // o contato com o chão: um escurecido macio embaixo do pé, para ninguém flutuar
  var matS = (function() {
    var c = document.createElement("canvas");
    c.width = c.height = 128;
    var x = c.getContext("2d"), d = x.createRadialGradient(64, 64, 6, 64, 64, 64);
    d.addColorStop(0, "rgba(16,38,61,.55)");
    d.addColorStop(0.45, "rgba(16,38,61,.24)");
    d.addColorStop(1, "rgba(16,38,61,0)");
    x.fillStyle = d;
    x.fillRect(0, 0, 128, 128);
    return new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false });
  })();
  // de perto (os papéis, só imagem) o boneco sai com as curvas finas; na maquete, onde tem uns 20 px, com poucas faces
  var fino = false;
  function capsula(r, a, b, m) {
    var d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), c = new Mesh(new CapsuleGeometry(r, d.length(), fino ? 6 : 2, fino ? 18 : 7), m || matP);
    c.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    c.quaternion.setFromUnitVectors(UM, d.normalize());
    return c;
  }
  // as peças de um boneco (ou de uma árvore) numa malha só por material: menos trabalho por quadro
  function juntar(g2) {
    var por = /* @__PURE__ */ new Map(), n = new Group();
    g2.updateMatrixWorld(true);
    g2.children.forEach(function(m) {
      if (m.contato) return;
      var ge = m.geometry.clone().applyMatrix4(m.matrix);
      if (!por.has(m.material)) por.set(m.material, []);
      por.get(m.material).push(ge);
    });
    g2.children.filter(function(m) {
      return m.contato;
    }).forEach(function(m) {
      n.add(m);
    });
    por.forEach(function(ges, mat) {
      var p = [], no = [], ix = [], b = 0;
      ges.forEach(function(ge) {
        var a = ge.attributes.position, q = ge.index;
        p.push.apply(p, a.array);
        no.push.apply(no, ge.attributes.normal.array);
        for (var i = 0; i < q.count; i++) ix.push(q.getX(i) + b);
        b += a.count;
      });
      var u = new BufferGeometry();
      u.setAttribute("position", new Float32BufferAttribute(p, 3));
      u.setAttribute("normal", new Float32BufferAttribute(no, 3));
      u.setIndex(ix);
      var m = new Mesh(u, mat);
      m.castShadow = m.receiveShadow = true;
      n.add(m);
    });
    return n;
  }
  function figura(o) {
    o = o || {};
    var g2 = new Group();
    var perfil = [[0, 0.64], [0.09, 0.645], [0.138, 0.69], [0.15, 0.78], [0.148, 0.9], [0.168, 1.08], [0.19, 1.26], [0.182, 1.35], [0.13, 1.42], [0.055, 1.455], [0, 1.46]].map(function(p) {
      return new Vector2(p[0], p[1]);
    });
    var corpo = new Mesh(new LatheGeometry(new SplineCurve(perfil).getPoints(fino ? 60 : 14), fino ? 40 : 14), matP);
    corpo.scale.z = 0.74;
    var cab = new Mesh(new SphereGeometry(0.118, fino ? 30 : 12, fino ? 22 : 9), matP);
    cab.position.y = 1.6;
    cab.scale.y = 1.08;
    var pe = new Mesh(new CircleGeometry(0.34, fino ? 40 : 14), matS);
    pe.rotation.x = -Math.PI / 2;
    pe.position.y = 6e-3;
    pe.renderOrder = 2;
    pe.contato = true;
    g2.add(corpo, cab, pe);
    [-1, 1].forEach(function(l) {
      var p = new Mesh(new CylinderGeometry(0.079, 0.054, 0.72, fino ? 26 : 8), matP), q = new Mesh(new SphereGeometry(0.057, fino ? 20 : 7, fino ? 14 : 5), matP);
      p.position.set(l * 0.071, 0.4, 0);
      p.rotation.z = l * 0.012;
      q.position.set(l * 0.068, 0.045, 0.018);
      q.scale.set(1, 0.8, 1.5);
      g2.add(p, q);
    });
    var br = { solto: [[0.182, 1.3, 0.02], [0.215, 1.06, 0.03], [0.19, 0.84, 0.08]], segura: [[0.182, 1.3, 0.02], [0.215, 1.08, 0.08], [0.11, 1.05, 0.25]], aponta: [[0.182, 1.3, 0.02], [0.33, 1.17, 0.16], [0.5, 1.33, 0.27]] };
    [[-1, o.e || "solto"], [1, o.d || "solto"]].forEach(function(l) {
      var p = br[l[1]].map(function(q) {
        return [q[0] * l[0], q[1], q[2]];
      });
      g2.add(capsula(0.043, p[0], p[1]), capsula(0.038, p[1], p[2]));
    });
    if (o.capacete) {
      var h = new Mesh(new SphereGeometry(0.137, fino ? 30 : 12, fino ? 14 : 5, 0, Math.PI * 2, 0, Math.PI / 2), o.capacete === "branco" ? matP : matO);
      h.position.y = 1.625;
      h.scale.y = 0.92;
      var ab = new Mesh(new CylinderGeometry(0.158, 0.158, 0.016, fino ? 34 : 12), h.material);
      ab.position.set(0, 1.628, 0.024);
      g2.add(h, ab);
    }
    if (o.traz === "prancheta") {
      var t = new Mesh(new BoxGeometry(0.25, 0.33, 0.022), matA);
      t.position.set(0, 1.12, 0.28);
      t.rotation.x = -0.5;
      g2.add(t);
    }
    if (o.traz === "rolo") {
      var c2 = capsula(0.036, [-0.235, 0.62, 0.1], [-0.2, 1.12, 0.13]);
      g2.add(c2);
    }
    if (o.traz === "celular") {
      var ce = new Mesh(new BoxGeometry(0.085, 0.165, 0.016), matA);
      ce.position.set(0.1, 1.12, 0.28);
      ce.rotation.x = -0.45;
      g2.add(ce);
    }
    return juntar(g2);
  }
  function pessoa(o, x, y, z, ry, e) {
    var g2 = figura(o);
    g2.position.set(x, y, z);
    g2.rotation.y = ry || 0;
    g2.scale.setScalar(e || 0.72);
    return g2;
  }
  // terreno: folhas de papel empilhadas, em curva de nível
  var matT = new MeshLambertMaterial({ color: 16777215 });
  function folha(pts, y, h) {
    var s = new Shape();
    pts.forEach(function(p, i) {
      if (!i) s.moveTo(p[0], p[1]);
      else if (p.length === 2) s.lineTo(p[0], p[1]);
      else s.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]);
    });
    s.closePath();
    var g2 = new ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 22 });
    g2.rotateX(-Math.PI / 2);
    var m = new Mesh(g2, matT);
    m.position.y = y;
    m.castShadow = m.receiveShadow = true;
    m.add(new LineSegments(new EdgesGeometry(g2, 32), matL));
    return m;
  }
  function terreno() {
    var g2 = new Group(), a = 7.7, b = 6;
    g2.add(folha([[-a, -b], [a, -b], [a, b], [-a, b]], -0.62, 0.3));
    g2.add(folha([[-a, -b], [a, -b], [a, b], [-a, b]], -0.32, 0.3));
    g2.add(folha([[a, b], [a, -1.6], [a - 1.6, -0.4, a - 1.4, 2, a - 2.1, 3.2], [a - 3, 4.4, 1.4, 4.2, 0.4, b]], -0.02, 0.24));
    g2.add(folha([[a, b], [a, 0.6], [a - 1, 1.4, a - 0.9, 2.8, a - 1.4, 4], [a - 2, 5.2, 3.4, 5, 2.7, b]], 0.22, 0.24));
    g2.add(folha([[a, b], [a, 2.8], [a - 0.6, 3.4, a - 0.5, 4.2, a - 0.9, 5], [a - 1.3, 5.7, 5.6, 5.8, 5, b]], 0.46, 0.24));
    var eixo = [];
    for (var i = 0; i < 5; i++) eixo.push((i - 2) * V, 0, -5.4, (i - 2) * V, 0, 4.6);
    for (i = 0; i < 4; i++) eixo.push(-6.2, 0, (i - 1.5) * V, 5.6, 0, (i - 1.5) * V);
    var ge = new BufferGeometry();
    ge.setAttribute("position", new Float32BufferAttribute(eixo, 3));
    var l = new LineSegments(ge, matE);
    l.position.y = 4e-3;
    g2.add(l);
    [[7, 0.7, -5.6, 1], [6.2, 0.7, -4.8, 0.7], [-7.2, 0, 5.4, 0.9], [6.9, 0.7, -3.6, 0.8], [-7.4, 0, 3.6, 0.65]].forEach(function(t) {
      g2.add(arvore(t[0], t[1] - 0, t[2], t[3]));
    });
    return g2;
  }
  var matE = new LineBasicMaterial({ color: 15237407, transparent: true, opacity: 0.75 }), gBola = new SphereGeometry(0.62, 18, 12), gTr = new CylinderGeometry(0.035, 0.035, 1, 6);
  function arvore(x, y, z, e) {
    var g2 = new Group(), b = new Mesh(gBola, matT), t = new Mesh(gTr, matT);
    b.position.y = 1.35;
    t.position.y = 0.45;
    b.castShadow = b.receiveShadow = true;
    g2.add(b, t);
    g2.position.set(x, y, z);
    g2.scale.setScalar(e);
    return g2;
  }
  // ---------- montagem ----------
  var itP = predio(), mP = malha(itP), grupo = new Group(), gP = new Group();
  mP.instanceMatrix.setUsage(DynamicDrawUsage);
  var chao = terreno();
  gP.add(chao, mP);
  grupo.add(gP);
  cena.add(grupo);
  // lista de materiais: cada tipo de peça deitado e arrumado no chão
  (function() {
    var de = function(tp) {
      return itP.filter(function(o) {
        return o.tipo === tp;
      });
    };
    de("pilar").forEach(function(o, i) {
      o.k = [-10.3 + i % 33 * 0.32, 0.12, -6.5 + Math.floor(i / 33) * 1.8, 1.5708, 0];
    });
    de("par").forEach(function(o, i) {
      var l = [[-9.2, -2.1], [-7, -2.1], [-3.9, -2.1]][i % 3];
      o.k = [l[0], 0.06 + Math.floor(i / 3) * 0.12, l[1], 1.5708, o.w < o.d ? 1.5708 : 0];
    });
    de("deg").forEach(function(o, i) {
      o.k = [-1.6 + i % 3 * 0.28, 0.08 + Math.floor(i / 3) * 0.14, -2.3, 0, 0];
    });
    de("laje").forEach(function(o, i) {
      o.k = [5.7 + i * 0.12, 0.1 + i * 0.3, -4 + i * 0.12, 0, 0];
    });
    de("cob").forEach(function(o, i) {
      o.k = [4.2 + i % 4 * 1.1, 1.5 + i * 0.09, -3.4 + i % 3 * 0.5, 0, 0];
    });
    de("tubo").forEach(function(o, i) {
      o.k = [-10.3 + i % 4 * 0.2 + (o.h > 1 ? 0 : 3.4 + Math.floor(i / 8) * 1.2), 0.08 + (o.h > 1 ? Math.floor(i / 4) * 0.12 : i % 8 * 0.05), o.h > 1 ? -2.1 + 3.1 : 0.45 + i % 8 * 0.17 - 0.35, o.h > 1 ? 1.5708 : 0, 0];
    });
    var ps = {};
    itP.forEach(function(o) {
      if (o.tipo === "fach") (ps[o.pid] = ps[o.pid] || []).push(o);
    });
    Object.keys(ps).forEach(function(k, i) {
      var cp = ps[k], bx = -9.3 + i % 10 * 2.07, bz = 2.55 + Math.floor(i / 10) * 1.62;
      cp.forEach(function(o) {
        var u = o.nx ? 1 : 0, ref = cp.reduce(function(s, z) {
          return s + (u ? z.z : z.x);
        }, 0) / cp.length, du = (u ? o.z : o.x) - ref;
        o.k = [bx + du, 0.08, bz + (HA / 2 - (o.y - Math.floor(o.an) * HA)), 1.5708, u ? 1.5708 : 0];
      });
    });
  })();
  function doTipo(t) {
    var l = volumes(t), m = malha(l);
    l.forEach(function(o, i) {
      E.set(0, 0, o.rz || 0);
      Q.setFromEuler(E);
      m.setMatrixAt(i, M4.compose(P.set(o.x, o.y, o.z), Q, S.set(o.w, o.h, o.d)));
    });
    return m;
  }
  var outros = {};
  function outro(n, filhos) {
    var g2 = new Group();
    filhos.forEach(function(f) {
      g2.add(f);
    });
    g2.visible = false;
    grupo.add(g2);
    outros[n] = g2;
  }
  // fantasma: o contorno do que ainda vai existir
  var fan = [];
  [[0, 0, 0, 8.8, 2 * HA, 6.6], [1.1, 2 * HA, 0, 6.6, HA, 6.6], [2.2, 3 * HA, -1.1, 4.4, HA, 4.4]].forEach(function(b) {
    var g2 = new EdgesGeometry(new BoxGeometry(b[3], b[4], b[5]));
    g2.translate(b[0], b[1] + b[4] / 2, b[2]);
    var p = g2.attributes.position.array;
    for (var i = 0; i < p.length; i++) fan.push(p[i]);
    for (i = 1; i < b[4] / HA; i++) {
      var y = b[1] + i * HA, w = b[3] / 2, d = b[5] / 2;
      fan.push(-w + b[0], y, d + b[2], w + b[0], y, d + b[2], w + b[0], y, d + b[2], w + b[0], y, -d + b[2]);
    }
  });
  var gf = new BufferGeometry();
  gf.setAttribute("position", new Float32BufferAttribute(fan, 3));
  var matF = new LineDashedMaterial({ dashSize: 0.24, gapSize: 0.17, transparent: true, opacity: 0 }), fant = new LineSegments(gf, matF);
  fant.computeLineDistances();
  gP.add(fant);
  // pessoas do prédio: nas lajes e no chão
  var CP = { capacete: "laranja" }, PR = { capacete: "branco", traz: "prancheta", e: "segura", d: "segura" };
  var povo = [[CP, -2.6, 0, 2.2, 0.3], [{}, -1.9, 0, 2.5, -0.3], [PR, 0.6, 0, 2.4, 0], [CP, -3.2, 1, 1.9, 0.2], [{ capacete: "branco" }, 0.4, 1, 2.2, -0.5], [CP, 2.6, 1, 2.3, 0.4], [PR, -0.4, 2, 2, 0.2], [CP, 2.2, 2, 2.4, -0.3], [CP, 3.4, 3, 0.6, 0.3], [CP, -6.6, 0, 1.6, 0.6], [PR, 5.4, 0, -3.6, -0.5]].map(function(p) {
    var o = pessoa(p[0], p[1], 0, p[3], p[4]);
    o.an = p[2];
    o.fora = Math.abs(p[1]) > 5;
    gP.add(o);
    return o;
  });
  outro("pequeno", [doTipo("pequeno"), folha([[-3.2, -2.6], [3.2, -2.6], [3.2, 2.6], [-3.2, 2.6]], -0.3, 0.3), arvore(-2.5, 0, 1.7, 0.75), pessoa({}, 2.3, 0.08, 1.9, 0.3, 0.66)]);
  outro("varios", [doTipo("varios"), folha([[-6.4, -5], [6.7, -5], [6.7, 5], [-6.4, 5]], -0.3, 0.3), arvore(-5.6, 0, 0.4, 0.6), arvore(-1.2, 0, -4.2, 0.6), arvore(6.1, 0, 1.6, 0.7), arvore(1.9, 0, 4.3, 0.55), pessoa(CP, -0.9, 0, 4, 0.3, 0.5), pessoa({}, 5.6, 0, 3.4, -0.3, 0.5)]);
  // as peças arrumadas de uma vez, para as cenas em que só o giro muda: nada é refeito na rolagem
  function arrumada(s) {
    var m = new InstancedMesh(mP.geometry, mP.material, itP.length);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    m.visible = false;
    itP.forEach(function(o, i) {
      m.setColorAt(i, C.set(s.P && o.pid === 2 && o.tipo === "fach" && o.cor === "parede" ? COR.laranja : COR[o.cor]));
    });
    pecas(s, 0, m);
    gP.add(m);
    return m;
  }
  var ex = [0, 5.6, 10.6, 14.2, 0];
  function pecas(s, agora, mP2) {
    var i, o, n = itP.length;
    var aG = s.gr, giro = -0.62 + Math.sin(agora * 0.22) * 0.07 * (parado ? 0 : 1) + (1 - s.A) * 0.5, cg = Math.cos(giro), sg = Math.sin(giro), gx = -6.1, gz = -3.6, avanco = s.A < 0.8 ? s.A * 1.28 : 1.024 + (s.A - 0.8) * 2.3;
    for (i = 0; i < n; i++) {
      o = itP[i];
      var x = o.x, y = o.y, z = o.z, rx = o.rx || 0, ry = 0, rz = o.rz || 0, k = 1;
      if (o.cam === 4) {
        if (aG < 0.02) {
          k = 1e-4;
        } else {
          if (o.tipo === "lanca") {
            var lx = o.x * aG, lz = o.z * aG;
            if (o.cabo === 2) y += (1 - s.A) * -3.2 + Math.sin(agora * 0.6) * 0.06 * (parado ? 0 : 1);
            if (o.cabo === 1) {
              var des = (1 - s.A) * 3.2;
              S.y = 0;
              y -= des / 2;
              o._h = o.h + des;
            }
            x = gx + lx * cg + lz * sg;
            z = gz - lx * sg + lz * cg;
            ry = giro;
          }
          // a grua se recolhe no próprio lugar (nunca atravessa o chão)
          if (aG < 1) {
            y *= aG;
            k = aG;
          }
        }
      } else {
        var ad = o.an >= 1 ? Math.floor(o.an) : 0;
        y += ex[o.cam] * s.E;
        if (s.F > 0 && (o.an > 1 || o.cam === 3)) y += s.F * (o.an >= 1.5 || o.cam === 3 ? 6.2 : 0);
        if (s.S > 0) y += s.S * ad * 1.45;
        if (o.tipo === "fach") {
          var fo = s.P * (0.75 + o.pid * 37 % 7 * 0.05);
          if (o.pid === 2) fo += s.P * 1.7;
          x += o.nx * fo;
          z += o.nz * fo;
          if (s.D > 0 && o.nz === 1 && (s.S > 0.01 || o.an < 3)) y += s.D * (o.an === 3 ? 0 : 0), k = 1 - s.D * 0.9999 * (o.nz === 1 ? 1 : 0);
        }
        // montagem: as peças chegam de cima, de baixo para cima no prédio
        var od = (ad * 0.72 + o.cam * 0.5 + o.ordem % 23 / 60 + (o.x > 1 && o.z < 0 ? 0.5 : 0) + (o.cam > 1 ? 0.25 : 0)) / 4.6, pr = prende((avanco - od) / 0.26, 0, 1);
        if (pr < 1) {
          var q2 = 1 - sai(pr);
          y += q2 * 4.2;
          if (pr <= 0.02) k = 1e-4;
          else k *= Math.min(1, 0.35 + pr * 1.4);
        }
        if (s.K > 0 && o.k) {
          var at = prende(s.K * 1.5 - o.ordem * 13 % 50 / 100, 0, 1);
          at = suave(at);
          var arco = Math.sin(at * Math.PI) * 2.4;
          x = mist(x, o.k[0], at);
          y = mist(y, o.k[1], at) + arco;
          z = mist(z, o.k[2], at);
          rx = o.k[3] * at;
          ry = o.k[4] * at;
        }
      }
      if (rx || ry || rz) {
        E.set(rx, ry, rz, "YXZ");
        if (o.k && s.K > 0) {
          QA.setFromAxisAngle(XV, rx);
          QB.setFromAxisAngle(UM, ry);
          Q.copy(QA).multiply(QB);
        } else Q.setFromEuler(E);
      } else Q.identity();
      mP2.setMatrixAt(i, M4.compose(P.set(x, y, z), Q, S.set(o.w * k, (o._h || o.h) * k, o.d * k)));
    }
    mP2.instanceMatrix.needsUpdate = true;
  }
  // s: o estado; pronta: a malha já arrumada desta cena (senão, a que se mexe)
  function montar(s, agora, pronta) {
    Object.keys(outros).forEach(function(k) {
      outros[k].visible = s.outro === k;
    });
    gP.visible = !s.outro;
    if (s.outro) return;
    gP.children.forEach(function(m) {
      if (m.isInstancedMesh) m.visible = m === (pronta || mP);
    });
    if (!pronta) pecas(s, agora, mP);
    povo.forEach(function(p) {
      p.visible = (p.fora || Math.max(s.D, s.F, s.S) > 0.35 && (s.F < 0.3 || p.an < 2) && s.A > 0.5) && s.K < 0.5;
      p.position.y = p.an * HA + 0.02 + s.S * p.an * 1.45;
    });
    matF.opacity = s.fan * 0.95;
    fant.visible = s.fan > 0.02;
    chao.visible = s.K < 0.5;
    chao.position.y = -s.K * 3;
  }
  // ---------- estados ----------
  var EST = {
    abre: { yaw: -37, pi: 22, A: 0.8, gr: 1, alt: 16.6, lar: 20.6, cy: 4.6, luz: 0.4 },
    camadas: { yaw: -37, pi: 22, A: 1, alt: 26.6, lar: 20.6, cy: 9.5, luz: 0.3 },
    etapas: { A: 0.46, fan: 1, gr: 1, yaw: -30, alt: 18.4, lar: 20.6, cy: 5.07 },
    dia: { yaw: -32, pi: 34, F: 1, alt: 20.7, lar: 20.2, cy: 4.89 },
    conferir: { yaw: -52, pi: 18, P: 1, alt: 12.3, lar: 20.2, cy: 2.49 },
    contas: { yaw: -20, pi: 57, K: 1, alt: 24.8, lar: 29.3, cy: 0.08 },
    equipe: { yaw: -28, pi: 17, D: 1, S: 1, alt: 17.8, lar: 20.2, cy: 5.43 },
    pequeno: { outro: "pequeno", pi: 25, alt: 5.1, lar: 8.5, cy: 0.48 },
    plano: { yaw: -37, pi: 25, alt: 13.8, lar: 20.2, cy: 2.21 },
    varios: { outro: "varios", pi: 25, alt: 11.7, lar: 17.1, cy: 2.08 },
    fim: { yaw: -37, pi: 22, alt: 18.4, lar: 20.7, cy: 5.07 }
  };
  var GIRO = { etapas: 1, dia: 1, conferir: 1, contas: 1, equipe: 1, pequeno: 1, plano: 1, varios: 1, fim: 1 };
  // a volta: p vai de 0 (o lugar entra por baixo) a 1 (sai por cima); no meio, o ângulo de leitura, e perto dele mais devagar
  function volta(p) {
    var u = prende(p, 0, 1) - 0.5;
    return 360 * (0.4 * u + 2.4 * u * u * u);
  }
  // a do fim se monta enquanto gira: o lote com o contorno, a grua trazendo as peças, os andares assentando, a obra pronta
  function doFim(p) {
    var m = prende((p - 0.1) / 0.42, 0, 1);
    return estado("fim", { A: suave(m), S: 0.55 * suave(m * 2.2) * (1 - suave((p - 0.36) / 0.2)), fan: 1 - suave((p - 0.34) / 0.14), gr: 1 - suave((p - 0.56) / 0.12) });
  }
  function estado(n, mais) {
    return Object.assign({ yaw: -37, pi: 22, A: 1, E: 0, D: 0, F: 0, P: 0, K: 0, S: 0, gr: 0, fan: 0, alt: 12, lar: 17, cy: 3, luz: 0.3 }, EST[n] || {}, mais);
  }
  var noite = 0;
  function tema() {
    var e = raiz.getAttribute("data-theme") === "dark";
    U.uTraco.value.set(e ? 661285 : 997987);
    U.uForca.value = e ? 0.62 : 0.5;
    noite = e ? 1 : 0;
    ceu.intensity = e ? 0.95 : 1.75;
    ceu.color.set(e ? 10469606 : 16777215);
    ceu.groundColor.set(e ? 1452092 : 12174543);
    sol.intensity = solP.intensity = e ? 0.85 : 2.1;
    sol.color.set(e ? 12572402 : 16777215);
    solP.color.copy(sol.color);
    matL.color.set(e ? 661285 : 997987);
    matF.color.set(e ? 15897914 : 997987);
    matE.color.set(e ? 15897914 : 15237407);
    matO.emissive.set(e ? 7025672 : 0);
    matA.emissive.set(e ? 1194079 : 0);
    U.uNoite.value = noite;
  }
  // desenha a cena de agora num quadro de w por h, com a maquete inteira dentro
  var CF = new Vector3(), CU = new Vector3(), bw = 0, bh = 0;
  function enquadrar(w, h, s) {
    var k = Math.min(w / s.lar, h / s.alt);
    cam.left = -w / 2 / k;
    cam.right = w / 2 / k;
    cam.top = h / 2 / k;
    cam.bottom = -h / 2 / k;
    cam.updateProjectionMatrix();
    var p = s.pi * g;
    CF.set(0, Math.sin(p), Math.cos(p));
    cam.position.copy(CF).multiplyScalar(120);
    cam.up.set(0, 1, 0);
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld();
    grupo.rotation.y = s.yaw * g;
    grupo.position.set(0, -s.cy, 0);
  }
  function pintar(w, h, dpr2, sombra) {
    solP.visible = w < 340;
    sol.visible = !solP.visible;
    U.uDpr.value = dpr2 * prende(w / 420, 0.45, 1);
    w = Math.round(w * dpr2);
    h = Math.round(h * dpr2);
    if (w > bw || h > bh) {
      bw = Math.max(w, bw);
      bh = Math.max(h, bh);
      R.setPixelRatio(1);
      R.setSize(bw, bh, false);
    }
    R.setViewport(0, bh - h, w, h);
    R.setScissor(0, bh - h, w, h);
    R.setScissorTest(true);
    if (sombra) R.shadowMap.needsUpdate = true;
    R.render(cena, cam);
  }
  // ---------- os lugares da página ----------
  var dpr = Math.min(window.devicePixelRatio || 1, 2), larg = 0, alto = 0, L = lugares.map(function(e) {
    return { e, n: e.dataset.palco, t: e.querySelector("canvas"), visto: false };
  });
  function medir() {
    var w = raiz.clientWidth;
    if (w === larg) return;
    larg = w;
    alto = raiz.clientHeight;
    L.forEach(function(l) {
      l.w = l.t.clientWidth;
      l.h = l.t.clientHeight;
      // as pequenas têm mais pontos do que a tela mostra: o traço fica fino e limpo ao girar
      l.d = l.w < 200 ? prende((window.devicePixelRatio || 1) * 1.5, 2, 3) : l.w < 340 ? 2 : dpr;
      l.t.width = Math.round(l.w * l.d);
      l.t.height = Math.round(l.h * l.d);
      l.x = l.t.getContext("2d");
      l.sujo = true;
      // perto do fim da página o lugar não chega a sair por cima: a volta se completa no fim da rolagem
      if (GIRO[l.n]) {
        var q = l.e.getBoundingClientRect(), fim = (alto - (q.top + window.scrollY - raiz.scrollHeight + alto)) / (alto + q.height);
        l.resto = 0.5 / (prende(fim, 0.6, 1) - 0.5);
      }
    });
  }
  // a do fim não tem relógio: é a mesma descendo e subindo
  function desenhar(l, s) {
    montar(s, l.n === "fim" ? 0 : tempo, l.m);
    enquadrar(l.w, l.h, s);
    pintar(l.w, l.h, l.d, true);
    l.x.clearRect(0, 0, l.t.width, l.t.height);
    l.x.drawImage(R.domElement, 0, 0, l.t.width, l.t.height, 0, 0, l.t.width, l.t.height);
    l.sujo = false;
  }
  // a abertura monta o prédio uma vez; no computador a grua continua girando devagar, no celular ela para
  var tempo = 0, ini = 0, MONTA = 2.6;
  function cenaDe(l, dt) {
    if (GIRO[l.n]) {
      var q = l.e.getBoundingClientRect(), alvo = prende((alto - q.top) / (alto + q.height), 0, 1);
      if (alvo > 0.5) alvo = 0.5 + Math.min(0.5, (alvo - 0.5) * l.resto);
      // fora da vista, já nasce no ângulo certo; à vista, sai do ângulo da imagem pronta; depois, um amortecimento de uns 80 ms
      if (l.q === void 0) l.q = q.bottom > 0 && q.top < alto ? 0.5 : alvo;
      l.q = l.q + (alvo - l.q) * (1 - Math.exp(-dt / 0.08));
      if (Math.abs(alvo - l.q) < 4e-4) l.q = alvo;
      if (l.q === l.p && !l.sujo) return null;
      l.p = l.q;
      var b = l.n === "fim" ? doFim(l.q) : l.b || (l.b = estado(l.n)), c = Object.assign({}, b, { yaw: b.yaw + volta(l.q) });
      if (l.n !== "fim" && !b.outro && !l.m) l.m = arrumada(b);
      return { s: c, viva: l.q !== alvo };
    }
    if (l.n === "abre") {
      var m = prende(ini / MONTA, 0, 1);
      return { s: estado("abre", { A: 0.8 * sai(m) }), viva: m < 1 || !cel };
    }
    // as camadas: abrem quando a maquete entra e as peças sobem e somem quando ela sai
    var r = l.e.getBoundingClientRect(), p = prende((alto - r.top) / (alto + r.height), 0, 1), e = suave((p - 0.22) / 0.26), f = suave((p - 0.6) / 0.24);
    if (l.p !== void 0 && Math.abs(l.p - p) < 8e-4 && !l.sujo) return null;
    l.p = p;
    l.t.style.opacity = (1 - f * f).toFixed(3);
    return { s: estado("camadas", { E: e, A: 1 - f * 0.55 }), viva: false };
  }
  var vivo = true, ligado = false, ult = 0, rolou = 0;
  function quadro(t) {
    if (!vivo || document.hidden) {
      ligado = false;
      return;
    }
    var passou = Math.min(0.25, (t - ult) / 1e3), dt = Math.min(0.05, passou);
    ult = t;
    tempo += dt;
    var viva = false;
    L.forEach(function(l) {
      if (!l.visto && !l.sujo) return;
      if (l.n === "abre" && l.visto) ini += dt;
      var c = cenaDe(l, passou);
      if (c) {
        desenhar(l, c.s);
        viva = viva || c.viva && l.visto;
      }
    });
    if (viva || rolou-- > 0) requestAnimationFrame(quadro);
    else ligado = false;
  }
  function acorda() {
    if (vivo && !ligado && !document.hidden) {
      ligado = true;
      ult = performance.now();
      requestAnimationFrame(quadro);
    }
  }
  function aoRolar() {
    rolou = 3;
    acorda();
  }
  function aoMedir() {
    medir();
    acorda();
  }
  function parar() {
    vivo = false;
    window.removeEventListener("scroll", aoRolar);
    window.removeEventListener("resize", aoMedir);
    document.removeEventListener("visibilitychange", acorda);
    olho.disconnect();
    troca.disconnect();
    L.forEach(function(l) {
      l.e.removeAttribute("data-pronto");
    });
    R.dispose();
  }
  R.domElement.addEventListener("webglcontextlost", function(e) {
    e.preventDefault();
    parar();
  });
  window.addEventListener("scroll", aoRolar, { passive: true });
  window.addEventListener("resize", aoMedir);
  document.addEventListener("visibilitychange", acorda);
  var olho = new IntersectionObserver(function(es) {
    es.forEach(function(x) {
      L.forEach(function(l) {
        if (l.e === x.target) l.visto = x.isIntersecting;
      });
    });
    acorda();
  }, { rootMargin: "20% 0px" });
  L.forEach(function(l) {
    olho.observe(l.e);
  });
  var troca = new MutationObserver(function() {
    tema();
    L.forEach(function(l) {
      l.sujo = true;
      l.p = void 0;
    });
    acorda();
  });
  troca.observe(raiz, { attributes: true, attributeFilter: ["data-theme"] });
  tema();
  medir();
  montar(estado("abre", { A: 0 }), 0);
  R.compile(cena, cam);
  L.forEach(function(l) {
    var c = cenaDe(l, 0);
    desenhar(l, c.s);
    l.e.setAttribute("data-pronto", "");
  });
  acorda();
  return parar;
}
export {
  iniciarMaquete
};
