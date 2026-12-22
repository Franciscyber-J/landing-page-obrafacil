// Desenho da obra em corte, feito por código (SVG): casa de dois pavimentos com metade pronta e metade em obra.
// Convenção de prancha: traço grosso = o que o corte atravessa; traço fino = o que se vê; tracejado = o que falta.
// As cores vêm do CSS (claro e escuro). Nenhuma palavra no desenho: só cotas numéricas, no formato do idioma.
const r = (n) => Math.round(n * 10) / 10;
const ret = (c, x, y, w, h, rx) => `<rect class="${c}" x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}"${rx ? ` rx="${rx}"` : ''}/>`;
const tra = (c, d) => `<path class="${c}" d="${d}"/>`;

// Pessoa em escala (92 de altura = 1,70 m). pose: gestor | engenheiro | equipe | cliente
export function pessoa(pose, x, y, k = 1, lado = 1) {
  const p = {
    gestor: { braco1: 'M-9,-68 L-15,-54 L-5,-47', braco2: 'M9,-68 L13,-53 L2,-49', item: '<rect class="tela" x="-7" y="-58" width="11" height="15" rx="2" transform="rotate(-14 -2 -50)"/>', cap: 'branco', roupa: 'r1' },
    engenheiro: { braco1: 'M-9,-68 L-14,-52 L-13,-38', braco2: 'M9,-68 L17,-58 L12,-47', item: '<rect class="rolo" x="-6" y="-54" width="34" height="6" rx="3" transform="rotate(-24 10 -51)"/>', cap: 'azulc', roupa: 'r2' },
    equipe: { braco1: 'M-9,-68 L-20,-60 L-26,-70', braco2: 'M9,-68 L15,-53 L13,-40', item: '<path class="fer" d="M-26,-70 L-29,-75"/><path class="ferro" d="M-29,-75 l-9,-4 l5,-7 z"/>', cap: 'laranja', roupa: 'r3' },
    cliente: { braco1: 'M-9,-68 L-14,-53 L-12,-40', braco2: 'M9,-68 L14,-54 L5,-60', item: '<rect class="tela" x="0" y="-68" width="7" height="12" rx="1.6" transform="rotate(12 3 -62)"/>', cap: null, roupa: 'r4' },
    equipe2: { braco1: 'M-9,-68 L-15,-55 L-6,-44', braco2: 'M9,-68 L15,-55 L16,-42', item: '<path class="balde" d="M11,-40 h11 l-1.6,13 h-7.8 z"/><path class="fino" d="M11,-40 q5.5,-7 11,0"/>', cap: 'laranja', roupa: 'r5' },
  }[pose];
  const cap = p.cap ? `<path class="cap ${p.cap}" d="M-9,-83.6 c0,-6.6 3.4,-10.4 6.6,-11.2 l.4,-1.4 h4 l.4,1.4 c3.2,.8 6.6,4.6 6.6,11.2 l3.2,.8 a1.3,1.3 0 0 1 -.3,2.5 h-22 a1.3,1.3 0 0 1 -.3,-2.5 z"/><path class="vinco" d="M-2.4,-94.6 v10 M2.4,-94.6 v10"/>` : '<path class="cabelo" d="M-7.6,-83 a7.7,7.7 0 0 1 15.2,-1 q-4,-3.6 -8,-3.4 q-3.2,.4 -7.2,4.4z"/>';
  return `<g class="pessoa ${p.roupa}" transform="translate(${x} ${y}) scale(${r(k * 10) / 10 * lado} ${k})">`
    + `<path class="perna" d="M-5,-40 L-6.5,-4"/><path class="perna" d="M5,-40 L6.5,-4"/><path class="pe" d="M-8.5,-1.8 h7"/><path class="pe" d="M4.6,-1.8 h7"/>`
    + `<path class="bra" d="${p.braco2}"/>`
    + `<path class="tronco" d="M-10,-66 q0,-7 7,-7 h6 q7,0 7,7 l-1.4,28 h-17.2 z"/>`
    + (p.roupa === 'r3' || p.roupa === 'r5' ? '<path class="faixa" d="M-9.4,-54 h18.8 M-5,-72.5 v18 M5,-72.5 v18"/>' : '')
    + `<circle class="rosto" cx="0" cy="-82" r="7"/>${cap}${p.item}<path class="bra" d="${p.braco1}"/></g>`;
}

function blocos(x0, x1, y0, filas) { // filas: [recuo do fim em blocos]; assenta de baixo para cima
  let s = ''; const h = 13, w = 26;
  filas.forEach((fim, i) => {
    const y = y0 - h * (i + 1); let x = x0 - (i % 2 ? w / 2 : 0);
    const lim = Math.min(x1, fim);
    while (x < lim - 2) {
      const a = Math.max(x, x0), b = Math.min(x + w, lim);
      if (b - a > 4) { s += ret('bloco', a, y, b - a - 1, h - 1, 1); if (b - a > 20) s += tra('furo', `M${r(a + 4)},${y + 6} h${r(b - a - 9)}`); }
      x += w;
    }
  });
  return s;
}
const janela = (x, y, w, h, n = 2) => {
  let s = ret('vidro', x, y, w, h) + ret('fino vazio', x - 3, y - 3, w + 6, h + 6);
  for (let i = 1; i < n; i++) s += tra('fino', `M${r(x + (w * i) / n)},${y} v${h}`);
  return s + tra('luz', `M${x + 7},${y + h - 9} L${x + 25},${y + 9} M${x + 15},${y + h - 9} L${x + 27},${y + h - 23}`);
};
const pilar = (x, topo, base) => ret('concreto', x, topo, 12, base - topo) + tra('fino', `M${x},${topo} V${base} M${x + 12},${topo} V${base}`);
const espera = (x, y) => tra('ferro', `M${x + 2.5},${y} v-30 M${x + 6},${y} v-34 M${x + 9.5},${y} v-30 M${x + 1},${y - 9} h10 M${x + 1},${y - 19} h10`);

function laje(x0, x1, y, h = 15) { // laje treliçada: capa cheia em cima, lajotas entre as vigotas
  let s = ret('corte', x0, y, x1 - x0, h);
  for (let x = x0 + 14; x + 18 < x1 - 8; x += 25) s += tra('lajota', `M${x + 2},${y + 5.5} h13 l2,7.5 h-17 z`);
  return s;
}

export function casa({ num }) {
  const G = 520, F0 = 508, L1 = 346, F1 = 346, L2 = 184;
  let s = '';
  // fundações (dentro da terra)
  s += '<g class="fund">';
  for (const x of [56, 304, 436, 596, 746]) s += tra('sapata', `M${x - 7},${G + 8} V${G + 50} L${x - 30},${G + 66} V${G + 78} H${x + 30} V${G + 66} L${x + 7},${G + 50} V${G + 8}`);
  s += tra('sapata2', `M49,${G + 20} H753`) + '</g>';
  // árvore atrás
  s += `<g class="mato">${tra('fino', `M22,${G} V${G - 74}`)}${tra('folha', `M22,${G - 128} c18,0 27,16 25,31 c9,11 2,31 -14,32 c-9,7 -21,5 -26,-3 c-13,-1 -19,-15 -11,-26 c-6,-17 8,-34 26,-34z`)}</g>`;

  // ---------- lado pronto ----------
  s += '<g class="et e1 dentro">';
  s += ret('comodo', 62, L1 + 15, 246, F0 - L1 - 15) + ret('comodo', 308, L1 + 15, 122, F0 - L1 - 15);
  s += janela(92, 396, 84, 74, 2);
  // sala: sofá, tapete, luminária, quadro, planta
  s += tra('movel', `M196,${F0 - 5} v-24 q0,-6 6,-6 h6 v-12 q0,-7 7,-7 h54 q7,0 7,7 v12 h6 q6,0 6,6 v24 z`) + tra('fino', `M208,${F0 - 35} v16 h68 v-16 M242,${F0 - 52} v33 M202,${F0 - 5} v5 M282,${F0 - 5} v5`);
  s += tra('fino', `M236,${L1 + 15} v28`) + tra('lampada', 'M222,402 q14,-24 28,0 z');
  s += tra('fino', `M78,${F0} l3,-17 h12 l3,17`) + tra('folha', `M87,${F0 - 17} c-14,-10 -16,-26 -11,-36 c8,6 11,14 11,22 c1,-14 6,-24 13,-29 c4,16 -1,33 -13,43z`);
  // escada em corte
  let e = `M308,${F0}`; const deg = 10, ex = (430 - 316) / deg, ey = (F0 - F1) / deg;
  for (let i = 0; i < deg; i++) e += ` v${r(-ey)} h${r(ex)}`;
  s += tra('corte', `${e} V${F1 + 15} L322,${F0} Z`) + tra('fino', `M311,${F0 - 52} L424,${F1 - 38}`);
  for (let i = 0; i < deg; i += 2) s += tra('fino', `M${r(311 + i * ex + 3)},${r(F0 - (i + 1) * ey)} V${r(F0 - 52 - (i * ex + 3) * ((F0 - 52 - F1 + 38) / 113))}`);
  s += '</g><g class="et e2 dentro">';
  // pavimento de cima
  s += ret('comodo', 62, L2 + 15, 368, F1 - L2 - 15);
  s += janela(84, 232, 66, 56, 2);
  s += tra('movel', `M78,${F1} v-34 h8 v12 h82 q10,0 10,9 v13 h-6 v-6 h-88 v6 z`) + tra('movel', `M90,${F1 - 22} q0,-9 9,-9 h18 q7,0 7,9 z`);
  // banheiro com azulejo
  s += ret('azulejo', 214, L2 + 15, 88, F1 - L2 - 15); let az = '';
  for (let x = 225; x < 302; x += 11) az += `M${x},${L2 + 60} V${F1} `; for (let y = L2 + 60; y < F1; y += 11) az += `M214,${y} H302 `;
  s += tra('risco', az) + tra('louca', `M262,${F1 - 44} h34 q-1,14 -13,14 h-8 q-12,0 -13,-14z`) + tra('fino', `M279,${F1 - 30} V${F1}`) + ret('espelho', 264, 246, 30, 40, 3) + tra('louca', `M226,${F1} v-14 h-2 q-3,0 -3,-5 h26 q1,14 -10,14 v5 z`) + ret('louca', 220, F1 - 42, 10, 23, 2);
  s += ret('corte', 208, L2 + 15, 6, F1 - L2 - 15) + ret('corte', 302, L2 + 15, 6, F1 - L2 - 15);
  // porta e guarda-corpo
  s += tra('movel', `M330,${F1} V${F1 - 106} h42 V${F1}`) + '<circle class="ponto" cx="365" cy="294" r="1.8"/>';
  // telhado: tesoura, telhas e caixa d'água
  const cum = [245, 86], bei = [22, 184], bed = [468, 184];
  s += '</g><g class="et e3">';
  s += tra('telhadoF', `M${bei} L${cum} L${bed} Z`);
  s += tra('madeira', `M40,178 H450 M245,96 V178 M245,178 L140,132 M245,178 L350,132 M140,132 V178 M350,132 V178`);
  s += tra('agua', 'M184,176 l-5,-34 h56 l-5,34 z') + tra('fino', 'M176,142 h62 M181,154 h50');
  s += tra('telha', `M16,186 L245,82 L474,186`); let t = '';
  for (let i = 1; i < 20; i++) { t += `M${r(16 + i * 11.45 - 2)},${r(186 - i * 5.2 - 4)} l5,8 M${r(474 - i * 11.45 + 2)},${r(186 - i * 5.2 - 4)} l-5,8 `; }
  s += tra('telhaR', t) + '</g>';
  // paredes cortadas
  s += '<g class="et e1">' + ret('corte', 50, L1 + 15, 12, 35) + ret('corte', 50, 470, 12, F0 - 470) + tra('fino', `M50,396 V470 M56,396 V470 M62,396 V470`) + ret('corte', 303, L1 + 15, 6, 44) + '</g>';
  s += '<g class="et e2">' + ret('corte', 50, L2, 12, 48) + ret('corte', 50, 290, 12, F1 - 290) + tra('fino', `M50,232 V290 M56,232 V290 M62,232 V290`) + '</g>';

  // ---------- lado em obra ----------
  s += '<g class="et e1">' + ret('obraF', 442, L1 + 15, 310, F0 - L1 - 15) + pilar(590, L1 + 15, F0) + pilar(740, L1 + 15, F0) + ret('corte', 430, L1, 12, F0 - L1);
  let esc = '';
  for (const x of [464, 496, 528, 560, 622, 654, 686, 718]) esc += `M${x - 2.5},${F0} V430 M${x + 2.5},${F0} V430 M${x - 1.4},430 V${L1 + 25} M${x + 1.4},430 V${L1 + 25} M${x - 7},431 h14 M${x - 7},${F0 - 1} h14 `;
  s += tra('escora', esc) + ret('tabua', 452, L1 + 16, 132, 7) + ret('tabua', 606, L1 + 16, 128, 7);
  // blocos empilhados no térreo
  s += '<g>' + blocos(600, 736, F0, [736, 736, 736, 710]) + '</g>' + tra('palete', `M604,${F0 - 1} h128`);
  s += '</g><g class="et e2">' + laje(50, 752, L1) + laje(50, 442, L2);
  s += ret('corte', 430, L2, 12, L1 - L2);
  // parede subindo
  s += blocos(442, 590, F1, [590, 590, 590, 590, 590, 562, 536, 510, 482]);
  s += blocos(602, 740, F1, [740, 740, 688]);
  s += pilar(590, 236, F1) + pilar(740, 236, F1) + espera(590, 236) + espera(740, 236);
  s += '</g>';
  // o que falta: tracejado
  s += '<g class="falta">' + tra('trac', `M474,186 L520,164 M442,184 H752 V346 M442,199 H752 M456,178 L598,86 L800,186 M752,184 H800 M640,250 h64 v52 h-64 z M672,250 v52`) + '</g>';
  // gente
  s += '<g class="et e4">' + pessoa('cliente', 186, F0, 0.98, 1) + pessoa('equipe', 566, F1, 0.98, 1) + pessoa('gestor', 520, F0, 0.98, -1) + '</g>';
  // linha de pedreiro e prumo (os dois são laranja de verdade na obra)
  s += tra('linha', `M442,${F1 - 13 * 9 - 2} H590`);
  s += `<g class="prumo" style="transform-origin:640px 236px">${tra('linha', 'M640,236 V312')}<path class="peso" d="M634,312 h12 v9 l-6,13 l-6,-13 z"/></g>` + tra('fino', 'M602,236 h46 M602,254 l22,-18');
  // terreno
  s += ret('corte', 50, F0, 702, 9) + tra('chao', `M-1200,${G} H2200`);
  // cotas
  s += '<g class="cotas">' + tra('cota', `M-14,${L2} V${F0} M-20,${L2} h12 M-20,${L1} h12 M-20,${F0} h12 M-18,${L2 + 4} l8,-8 M-18,${L1 + 4} l8,-8 M-18,${F0 + 4} l8,-8`)
    + `<text x="-22" y="${(L1 + F0) / 2}" transform="rotate(-90 -22 ${(L1 + F0) / 2})">${num(2.8)}</text><text x="-22" y="${(L1 + L2) / 2}" transform="rotate(-90 -22 ${(L1 + L2) / 2})">${num(2.8)}</text></g>`;
  // realces das quatro partes
  const rea = [[452, 78, 354, 116], [446, 206, 310, 138], [446, 364, 294, 142], [66, 364, 232, 142]];
  s += rea.map(([x, y, w, h], i) => `<rect class="realce" data-r="${i}" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>`).join('');
  return `<svg class="casa" viewBox="-40 60 1040 540" aria-hidden="true" focusable="false">${s}</svg>`;
}

// O lote antes da obra: gabarito de madeira com as linhas esticadas, e a casa ainda tracejada.
export function lote() {
  let s = tra('chao', 'M-600,300 H2000'); let g = '';
  for (const x of [120, 150, 620, 650, 1090, 1120]) g += `M${x},300 V262 `;
  s += tra('trac casaNova', 'M150,296 V170 M150,170 L370,62 L620,176 M620,296 V110 M620,110 H1090 M1090,110 V296 M150,176 H620 M620,196 H1090 M150,292 H1090 M220,292 V210 h70 V292 M420,250 v-46 h110 v46 z M690,292 V226 h130 V292 M910,276 v-50 h110 v50 z M690,170 v-34 h100 v34 z M910,170 v-34 h100 v34 z');
  s += tra('estaca', g) + tra('tabuaL', 'M112,270 h46 M612,270 h46 M1082,270 h46');
  s += tra('linha', 'M135,268 H1105 M135,268 l-5,5 M1105,268 l5,5');
  s += pessoa('gestor', 560, 300, 1, 1) + pessoa('cliente', 470, 300, 0.96, -1);
  return `<svg class="lote" viewBox="0 30 1240 280" aria-hidden="true" focusable="false">${s}</svg>`;
}
export const figura = (p) => p === 'equipe'
  ? `<svg class="figura" viewBox="-12 -100 112 100" aria-hidden="true" focusable="false">${pessoa('equipe2', 6, 0, 0.98, 1)}${pessoa('equipe', 68, 0, 1, 1)}</svg>`
  : `<svg class="figura" viewBox="-16 -100 74 100" aria-hidden="true" focusable="false">${pessoa(p, 0, 0, 1, 1)}</svg>`;
