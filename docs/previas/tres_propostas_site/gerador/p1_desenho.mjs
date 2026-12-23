// Proposta 1: quatro obras em corte, cada uma num sistema construtivo, sobre o mesmo chão. SVG por código, sem nenhuma palavra.
// Traço grosso = o que o corte atravessa; fino = o que se vê; tracejado = o que falta.
const r = (n) => Math.round(n * 10) / 10;
export const ret = (c, x, y, w, h, rx) => `<rect class="${c}" x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}"${rx ? ` rx="${rx}"` : ''}/>`;
export const tra = (c, d) => `<path class="${c}" d="${d}"/>`;
const G = 520;

// Gente em escala. 92 de altura = 1,70 m.
const POSES = {
  tablet: ['M-9,-68 L-15,-54 L-5,-47', 'M9,-68 L13,-53 L2,-49', '<rect class="ob" x="-7" y="-58" width="12" height="16" rx="2" transform="rotate(-14 -2 -50)"/>'],
  rolo: ['M-9,-68 L-14,-52 L-13,-38', 'M9,-68 L17,-58 L12,-47', '<rect class="ob" x="-6" y="-54" width="34" height="6" rx="3" transform="rotate(-24 10 -51)"/>'],
  furadeira: ['M9,-68 L20,-62 L27,-68', 'M-9,-68 L-15,-54 L-13,-40', '<path class="obe" d="M25,-73 h13 v6 h-7 l-1,8 h-5 z M38,-70 h7"/>'],
  ergue: ['M-9,-69 L-17,-82 L-15,-98', 'M9,-69 L17,-82 L15,-98', ''],
  aponta: ['M9,-68 L20,-70 L31,-77', 'M-9,-68 L-14,-53 L-12,-40', ''],
  celular: ['M-9,-68 L-14,-53 L-12,-40', 'M9,-68 L14,-54 L5,-60', '<rect class="ob" x="0" y="-68" width="7" height="12" rx="1.6" transform="rotate(12 3 -62)"/>'],
  livre: ['M-9,-68 L-13,-53 L-12,-39', 'M9,-68 L13,-53 L12,-39', ''],
  caixa: ['M-9,-68 L-13,-54 L4,-50', 'M9,-68 L14,-56 L22,-52', '<rect class="obm" x="2" y="-66" width="26" height="19" rx="1.5"/>'],
};
const CABELO = {
  curto: '<path class="cab" d="M-7.6,-82.5 a7.7,7.7 0 0 1 15.2,-1.2 q-4,-3.4 -8,-3.2 q-3.2,.4 -7.2,4.4z"/>',
  coque: '<circle class="cab" cx="-6.6" cy="-90" r="3.8"/><path class="cab" d="M-7.9,-80 a7.9,7.9 0 0 1 15.4,-4 q-7,-2.6 -11,-1.6 q-3,1 -4.4,5.6z"/>',
  longo: '<path class="cab" d="M-8.4,-68 q-1.6,-9 0,-16 a8.2,8.2 0 0 1 16,0 q.6,2.4 .2,4 q-3.4,-5.4 -8,-6 q-4,1 -4.6,8 q0,6 -.6,10z"/>',
  crespo: '<circle class="cab" cx="0" cy="-86.5" r="8.6"/>',
};
// {pose, cabelo, mulher, capacete, colete, pele 1-4, roupa 1-5}
export function pessoa({ pose = 'livre', cabelo = 'curto', mulher = false, capacete = false, colete = false, pele = 2, roupa = 1, grisalho = false }, x, y, k = 1, lado = 1) {
  const [b1, b2, item] = POSES[pose]; const l = mulher ? 8.6 : 10;
  const tronco = mulher ? 'M-8.6,-67 q0,-6.4 6,-6.4 h5.2 q6,0 6,6.4 q-1.6,8 -1,12 q1,7 1.4,16 h-18 q.4,-9 1.4,-16 q.6,-4 -1,-12z' : 'M-10,-66 q0,-7 7,-7 h6 q7,0 7,7 l-1.4,28 h-17.2 z';
  const cabeca = `${cabelo === 'crespo' && !capacete ? CABELO.crespo : ''}<circle class="rosto" cx="0" cy="-82" r="7"/>${capacete ? (cabelo === 'longo' ? '<path class="cab" d="M-7,-84 q-3.4,8 -1.6,15 l4,.6 q-1.4,-8 0,-13z"/>' : cabelo === 'coque' ? '<circle class="cab" cx="-7" cy="-79" r="3.2"/>' : '') + '<path class="cap" d="M-9,-83.6 c0,-6.6 3.4,-10.4 6.6,-11.2 l.4,-1.4 h4 l.4,1.4 c3.2,.8 6.6,4.6 6.6,11.2 l3.2,.8 a1.3,1.3 0 0 1 -.3,2.5 h-22 a1.3,1.3 0 0 1 -.3,-2.5 z"/><path class="vinco" d="M-2.4,-94.6 v10 M2.4,-94.6 v10"/>' : cabelo === 'crespo' ? '<path class="cab" d="M-8,-82 a8,8 0 0 1 16,-1 q-4,-4 -8,-4 q-4,0 -8,5z"/>' : CABELO[cabelo]}`;
  return `<g class="pes v${roupa} s${pele}${grisalho ? ' gri' : ''}" transform="translate(${r(x)} ${r(y)}) scale(${r(k * lado * 100) / 100} ${k})">`
    + '<path class="perna" d="M-5,-40 L-6.5,-4"/><path class="perna" d="M5,-40 L6.5,-4"/><path class="pe" d="M-8.5,-1.8 h7"/><path class="pe" d="M4.6,-1.8 h7"/>'
    + `<path class="bra" d="${b2}"/><path class="tro" d="${tronco}"/>${colete ? `<path class="col" d="${tronco}"/><path class="fai" d="M-${l - 0.8},-52 h${(l - 0.8) * 2}"/>` : ''}${cabeca}${item}<path class="bra" d="${b1}"/></g>`;
}
const g = (c, s) => `<g class="${c}">${s}</g>`;
const janela = (x, y, w, h, n = 2) => { let s = ret('vid', x, y, w, h); for (let i = 1; i < n; i++) s += tra('fino', `M${r(x + (w * i) / n)},${y} v${h}`); return s + tra('luz', `M${x + 7},${y + h - 8} L${x + 22},${y + 9}`); };
const planta = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${tra('mov', 'M-8,0 l-2,-15 h20 l-2,15 z')}${tra('fol', 'M0,-15 c-14,-9 -16,-25 -11,-35 c8,6 11,14 11,22 c1,-14 6,-24 13,-29 c4,16 -1,33 -13,42z')}</g>`;
const arvore = (x, k = 1) => `<g transform="translate(${x} ${G}) scale(${k})">${tra('fino', 'M0,0 V-66')}<circle class="fol" cx="0" cy="-92" r="30"/>${tra('fino', 'M0,-60 l12,-16 M0,-70 l-11,-14')}</g>`;
const sofa = (x, y) => tra('mov', `M${x},${y - 4} v-22 q0,-6 6,-6 h5 v-10 q0,-7 7,-7 h50 q7,0 7,7 v10 h5 q6,0 6,6 v22 z`) + tra('fino', `M${x + 11},${y - 32} v14 h64 v-14 M${x + 43},${y - 48} v30`);
const mesa = (x, y, w = 60) => tra('fino', `M${x + 5},${y} V${y - 30} M${x + w - 5},${y} V${y - 30}`) + ret('mov', x, y - 34, w, 5, 1);
const luz = (x, y, h = 26) => tra('fino', `M${x},${y} v${h}`) + tra('lam', `M${x - 12},${y + h + 12} q12,-20 24,0 z`);
const escada = (x0, y0, x1, y1, n) => { let e = `M${x0},${y0}`; const dx = (x1 - x0) / n, dy = (y0 - y1) / n; for (let i = 0; i < n; i++) e += ` v${r(-dy)} h${r(dx)}`; return tra('cor', `${e} v11 L${x0 + dx * 1.2},${y0} Z`) + tra('fino', `M${x0 + 3},${y0 - 34} L${x1 - 3},${y1 - 34}`); };

/* 1. Prédio de concreto, com grua (Cronograma) */
function concreto() {
  const n = [508, 404, 300, 196, 92], X = [70, 232, 394, 556, 708]; let s = '', f = '';
  for (const x of X) f += tra('fun', `M${x - 14},${G + 8} h42 v14 h-42 z M${x - 8},${G + 22} V${G + 78} h9 V${G + 22} M${x + 13},${G + 22} V${G + 78} h9 V${G + 22}`);
  s += g('fund', f + tra('fun2', `M70,${G + 15} H722`));
  // grua
  let m = '', j = ''; for (let y = 508; y > 96; y -= 20) m += `M22,${y} L36,${y - 20} M36,${y} L22,${y - 20} `; for (let x = 44; x < 590; x += 18) j += `M${x},84 l9,11 l9,-11 `;
  s += g('grua', tra('fino', `M22,${G} V84 M36,${G} V84 ${m}`) + tra('med', 'M-34,84 H600 M36,95 H600 M36,84 V95') + tra('fino', `${j} M29,66 L-28,84 M29,66 L330,84 M22,84 L29,66 L36,84`) + ret('cor', -36, 84, 26, 18) + ret('mov', 38, 97, 17, 19, 2) + tra('lin', 'M470,95 V140 M470,140 L440,158 M470,140 L500,158') + ret('pai', 428, 158, 84, 9, 1));
  // térreo pronto: vidro, recepção
  s += ret('com', 84, n[1] + 12, 624, 92);
  for (const [a, b] of [[84, 232], [246, 394]]) s += ret('vid', a, n[1] + 12, b - a, 92) + tra('fino', `M${r(a + (b - a) / 3)},${n[1] + 12} V508 M${r(a + (2 * (b - a)) / 3)},${n[1] + 12} V508`);
  s += mesa(446, 508, 56) + planta(424, 508, 0.8) + luz(474, n[1] + 12, 14) + escada(570, 508, 700, n[1] + 12, 11);
  // 1º andar: divisórias, dutos
  s += ret('com', 84, n[2] + 12, 310, 92) + ret('cor', 164, n[2] + 12, 5, 92) + ret('cor', 312, n[2] + 12, 5, 92) + tra('med', `M92,${n[2] + 24} H386`) + tra('fino', `M92,${n[2] + 18} H386 M92,${n[2] + 30} H386 M200,${n[2] + 30} v10 M280,${n[2] + 30} v10`) + janela(98, 336, 50, 44) + mesa(192, 404, 50) + mesa(262, 404, 40);
  s += ret('pai', 420, 338, 52, 66, 1) + ret('pai', 478, 338, 52, 66, 1);
  // 2º andar: escoras e forma da próxima laje
  let e = ''; for (let x = 90; x < 700; x += 27) if (X.every((q) => Math.abs(q + 7 - x) > 14)) e += `M${x - 2},300 V252 M${x + 2},300 V252 M${x},252 V${n[3] + 20} M${x - 6},252 h12 M${x - 6},299 h12 `;
  s += tra('esc', e) + ret('mad', 84, n[3] + 12, 624, 6);
  for (const y of n.slice(0, 4)) s += ret('cor', 62, y, 660, 12);
  for (const x of X) s += ret('con', x, n[1] + 12, 14, 92) + ret('con', x, n[2] + 12, 14, 92) + ret('con', x, n[3] + 12, 14, 92);
  s += ret('con', 70, 132, 14, 64) + ret('con', 232, 132, 14, 64) + ret('con', 394, 150, 14, 46) + X.map((x, i) => tra('fer', `M${x + 3},${[132, 132, 150, 196, 196][i]} v-26 M${x + 7},${[132, 132, 150, 196, 196][i]} v-30 M${x + 11},${[132, 132, 150, 196, 196][i]} v-26`)).join('');
  s += g('falta', tra('tra', `M62,${n[4]} H722 V196 M62,${n[4] + 12} H722 M556,${n[4] + 12} V160 M570,${n[4] + 12} V160 M708,${n[4] + 12} V160 M260,${n[4] + 24} h110 v54 h-110 z M424,${n[4] + 24} h110 v54 h-110 z M584,${n[4] + 24} h110 v54 h-110 z`));
  s += pessoa({ pose: 'aponta', mulher: true, cabelo: 'coque', capacete: true, colete: true, pele: 3, roupa: 2 }, 330, 196, 0.62) + pessoa({ pose: 'rolo', capacete: true, colete: true, pele: 1, roupa: 1 }, 372, 196, 0.62, -1) + pessoa({ pose: 'furadeira', capacete: true, colete: true, pele: 4, roupa: 3 }, 640, 404, 0.62, -1) + pessoa({ pose: 'livre', mulher: true, cabelo: 'longo', pele: 2, roupa: 4 }, 290, 508, 0.62);
  return s;
}

/* 2. Galpão de aço (Diário de obra) */
function aco() {
  let s = '', f = ''; const L = 60, R = 724, B = 268, C = 392, T = 214;
  for (const x of [L, 226, C, 558, R]) f += tra('fun', `M${x - 9},${G + 6} h18 v26 h16 v16 h-50 v-16 h16 z`);
  s += g('fund', f);
  s += ret('com', L, 300, C - L, 208);
  // fechamento do fundo, com telha metálica, até a metade
  let on = ''; for (let x = L + 12; x < C; x += 12) on += `M${x},${r(B + 16 - ((x - L) / (C - L)) * (B - T))} V508 `; s += tra('ris', on);
  // prateleiras
  for (const x of [92, 176]) { s += tra('med', `M${x},508 V352 M${x + 66},508 V352`); for (const y of [404, 456, 504]) s += ret('cor', x, y, 66, 4); s += ret('pai', x + 6, 378, 24, 26, 1) + ret('mov', x + 34, 372, 26, 32, 1) + ret('pai', x + 8, 430, 30, 26, 1) + ret('mov', x + 8, 480, 22, 24, 1) + ret('pai', x + 34, 476, 26, 28, 1); }
  // contraventamento e terças vistas, no lado aberto
  s += tra('fino', `M${C + 8},300 L${558 - 6},500 M${C + 8},500 L${558 - 6},300 M566,300 L${R - 8},500 M566,500 L${R - 8},300 M${C},352 H${R} M${C},420 H${R}`);
  // pórtico: pilares e vigas em I
  const I = (x) => ret('acoI', x - 7, B, 14, 508 - B) + tra('fino', `M${x - 4},${B} V508 M${x + 4},${B} V508`) + ret('cor', x - 13, 503, 26, 5);
  s += I(226) + I(558) + I(C) + I(L) + I(R);
  const viga = (x0, y0, x1, y1) => tra('acoI', `M${x0},${y0} L${x1},${y1} v15 L${x0},${y0 + 17} z`) + tra('fino', `M${x0},${y0 + 4} L${x1},${y1 + 4} M${x0},${y0 + 13} L${x1},${y1 + 11}`);
  s += viga(L - 7, B, C, T) + viga(R + 7, B, C, T).replace('v15', 'v15');
  for (let i = 0; i <= 12; i++) { const x = L + ((C - L) * i) / 12; s += ret('cor', x - 3, B - ((B - T) * i) / 12 - 8, 6, 8); if (i < 9) { const q = R - ((R - C) * i) / 12; s += ret('cor', q - 3, B - ((B - T) * i) / 12 - 8, 6, 8); } }
  s += tra('tel', `M${L - 16},${B - 7} L${C},${T - 12}`);
  s += g('falta', tra('tra', `M${C},${T - 12} L${R + 16},${B - 7} V508 M440,508 V390 h84 V508`));
  // plataforma tesoura
  s += ret('mov', 596, 486, 92, 14, 3) + '<circle class="rod" cx="612" cy="503" r="6"/><circle class="rod" cx="672" cy="503" r="6"/>' + tra('med', 'M604,486 L680,448 M680,486 L604,448 M604,448 L680,410 M680,448 L604,410') + ret('cor', 594, 402, 96, 7) + tra('fino', 'M596,402 v-34 h92 v34 M596,384 h92 M642,402 v-34');
  // perfis no chão e prumo
  s += g('', [0, 1, 2].map((i) => ret('acoI', 430 + i * 5, 500 - i * 9, 132 - i * 10, 8) + tra('fino', `M${430 + i * 5},${504 - i * 9} h${132 - i * 10}`)).join(''));
  s += pessoa({ pose: 'tablet', mulher: true, cabelo: 'longo', capacete: true, colete: true, pele: 1, roupa: 4 }, 304, 508, 0.9) + pessoa({ pose: 'livre', capacete: true, colete: true, pele: 4, roupa: 1 }, 344, 508, 0.94, -1) + pessoa({ pose: 'ergue', capacete: true, colete: true, pele: 2, roupa: 3 }, 624, 402, 0.86) + pessoa({ pose: 'furadeira', mulher: true, cabelo: 'coque', capacete: true, colete: true, pele: 3, roupa: 2 }, 660, 402, 0.82);
  s += tra('lin', `M392,232 V470`) + tra('peso', 'M387,470 h10 v8 l-5,12 l-5,-12 z') + arvore(12, 0.9);
  return s;
}

/* 3. Madeira: painéis, montantes e vigotas (Financeiro) */
function madeira() {
  let s = '', f = ''; const F0 = 508, F1 = 350, T = 182;
  f += tra('fun', `M52,${G + 4} H712 V${G + 22} H690 V${G + 40} H662 V${G + 22} H396 V${G + 40} H368 V${G + 22} H102 V${G + 40} H74 V${G + 22} H52 z`); s += g('fund', f);
  // lado pronto
  s += ret('com', 70, F1 + 16, 296, F0 - F1 - 16) + ret('com', 70, 150, 296, F1 - 150) + janela(96, 402, 96, 62, 3) + mesa(224, F0, 78) + luz(262, F1 + 16, 34) + tra('mov', `M236,${F0} v-20 h16 v20 M276,${F0} v-20 h16 v20`) + planta(336, F0, 0.95);
  s += tra('mov', `M92,${F1} v-34 h8 v12 h86 q10,0 10,9 v13 h-6 v-6 h-92 v6 z`) + janela(108, 214, 70, 58, 2) + ret('mov', 232, 262, 96, F1 - 262, 2) + tra('fino', `M264,262 V${F1} M296,262 V${F1} M258,300 v12 M290,300 v12 M322,300 v12`);
  // montantes do lado aberto
  let m = ''; for (let x = 392; x < 690; x += 29) { m += ret('mad', x, F1 + 22, 7, F0 - F1 - 28); if (x < 640) m += ret('mad', x, r(T + (x - 392) * 0.1 + 6), 7, r(F1 - T - (x - 392) * 0.1 - 12)); }
  s += m + ret('mad', 382, F1 + 16, 312, 6) + ret('mad', 382, F0 - 6, 312, 6) + ret('mad', 382, F1 - 6, 262, 6) + tra('mad', `M382,${T} L644,${T + 26} v6 L382,${T + 6} z`) + tra('fino', `M399,${F0 - 6} L508,${F1 + 22}`) + ret('mad', 430, F1 + 66, 104, 9) + ret('vaz', 435, F1 + 76, 94, 60);
  // manta de isolamento (símbolo de desenho técnico) dentro da parede pronta
  const onda = (y0, y1) => { let d = `M59,${y0}`; for (let y = y0; y < y1 - 6; y += 6) d += ` q${(Math.round((y - y0) / 6) % 2 ? -1 : 1) * 11},3 0,6`; return tra('ris2', d); };
  s += ret('mad', 50, 132, 20, F0 - 132) + onda(140, F1 - 4) + onda(F1 + 18, F0 - 2) + ret('mad', 366, 160, 16, F0 - 160) + ret('cor', 46, 126, 5, F0 - 126);
  // vigotas cortadas, com o X da madeira, e o piso
  const vig = (x0, x1, y) => { let v = ret('cor', x0, y, x1 - x0, 5); for (let x = x0 + 8; x < x1 - 8; x += 28) v += ret('mad', x, y + 5, 9, 15) + tra('fin2', `M${x},${y + 5} l9,15 M${x + 9},${y + 5} l-9,15`); return v; };
  s += vig(46, 694, F1 - 4) + ret('cor', 46, F0, 660, 7);
  // cobertura de uma água, sobe para a esquerda
  s += tra('mad', 'M20,122 L382,160 v16 L20,138 z') + tra('tel', 'M14,116 L386,155') + tra('fin2', [...Array(12)].map((_, i) => `M${48 + i * 28},${r(125 + i * 2.94)} v16`).join(' '));
  s += g('falta', tra('tra', `M386,155 L724,190 M382,176 L724,212 M694,196 V${F1} M694,350 V508`));
  // painel erguido por duas pessoas e madeira empilhada
  s += tra('pai', `M560,${F1 - 4} l26,-124 l34,7 l-26,124 z`) + tra('fino', `M568,${F1 - 44} l34,7 M577,${F1 - 86} l34,7`);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - (j === 3 ? 2 : 0); i++) s += ret('mad', 574 + i * 19, F0 - 11 - j * 11, 18, 10);
  s += pessoa({ pose: 'aponta', capacete: true, colete: true, pele: 3, roupa: 3 }, 540, F1 - 4, 0.9) + pessoa({ pose: 'ergue', mulher: true, cabelo: 'coque', capacete: true, colete: true, pele: 1, roupa: 1 }, 644, F1 - 4, 0.88, -1);
  s += pessoa({ pose: 'tablet', capacete: true, colete: true, pele: 2, roupa: 4 }, 446, F0, 0.94, -1) + pessoa({ pose: 'caixa', mulher: true, cabelo: 'longo', capacete: true, colete: true, pele: 4, roupa: 2 }, 508, F0, 0.92) + arvore(-6, 0.8);
  return s;
}

/* 4. Reforma: o que existia (cinza) e o que é novo (Cliente) */
function reforma() {
  let s = '', f = ''; const F0 = 508, F1 = 336, F2 = 166;
  for (const x of [66, 372, 700]) f += tra('fun', `M${x - 12},${G + 4} h24 v34 h18 v18 h-60 v-18 h18 z`); f += tra('fun2', `M396,${G + 30} H676`); s += g('fund', f);
  s += ret('com', 78, F1 + 18, 622, F0 - F1 - 18) + ret('com', 78, F2 + 16, 330, F1 - F2 - 16);
  // térreo aberto: sala e cozinha
  s += janela(112, 396, 92, 74, 2) + sofa(206, F0) + luz(250, F1 + 18, 32) + planta(100, F0, 1.05) + ret('mov', 560, 424, 118, 84, 2) + tra('fino', 'M560,444 H678 M600,444 V508 M640,444 V508') + ret('mov', 560, 372, 78, 34, 2) + tra('fino', 'M599,372 v34') + tra('fino', 'M656,424 v-14 q0,-6 -8,-6') + ret('vid', 648, 366, 34, 38);
  s += escada(410, F0, 540, F1 + 4, 11);
  // parede que saiu: tracejada; viga nova em laranja
  s += g('falta', tra('tra', `M322,${F1 + 18} V${F0} M346,${F1 + 18} V${F0}`)) + tra('nova', `M296,${F1 + 18} H396 v12 H296 z`);
  // andar de cima: escritório e quarto
  s += janela(110, 222, 74, 62, 2) + tra('mov', `M108,${F1} v-32 h8 v12 h78 q10,0 10,8 v12 h-6 v-6 h-84 v6 z`) + ret('cor', 226, F2 + 16, 6, F1 - F2 - 16) + mesa(262, F1, 88) + ret('mov', 286, F1 - 62, 40, 26, 2) + tra('fino', `M306,${F1 - 36} v2 M296,${F1 - 34} h20`) + tra('mov', `M296,${F1} v-22 h20 v22`) + luz(306, F2 + 16, 18);
  // terraço novo
  s += ret('mov', 470, F1 - 44, 84, 6, 2) + tra('fino', `M480,${F1} v-38 M544,${F1} v-38`) + planta(602, F1, 1.1) + planta(660, F1, 0.85) + tra('fino', `M420,${F1 - 46} H700 M700,${F1 - 46} V${F1} M440,${F1 - 46} V${F1} M570,${F1 - 46} V${F1} M636,${F1 - 46} V${F1}`);
  // estrutura que já existia
  const velho = (x, y, w, h) => ret('vel', x, y, w, h);
  s += velho(54, F2, 24, 56) + velho(54, 284, 24, 112) + velho(54, 470, 24, 38) + tra('fino', `M54,222 V284 M66,222 V284 M78,222 V284 M54,396 V470 M66,396 V470 M78,396 V470`) + velho(688, F1, 24, 30) + velho(688, 404, 24, 104) + tra('fino', 'M688,366 V404 M700,366 V404 M712,366 V404') + velho(54, F1, 658, 18) + velho(408, F2 + 16, 18, 26) + velho(408, 318, 18, 18) + tra('fino', `M412,208 V318 M422,208 V318`);
  s += velho(40, F2, 394, 16) + ret('cor', 40, F2 - 6, 394, 6) + velho(40, F2 - 24, 12, 18) + velho(422, F2 - 24, 12, 18) + ret('cor', 54, F0, 658, 9);
  s += tra('nova', `M426,${F1 - 8} H700 v8 H426 z`);
  s += pessoa({ pose: 'celular', mulher: true, cabelo: 'crespo', pele: 4, roupa: 4 }, 350, F0, 0.96) + pessoa({ pose: 'livre', grisalho: true, pele: 1, roupa: 5 }, 384, F0, 0.98, -1) + pessoa({ pose: 'tablet', capacete: true, colete: true, pele: 2, roupa: 1 }, 184, F0, 0.96, 1) + pessoa({ pose: 'furadeira', mulher: true, cabelo: 'coque', capacete: true, colete: true, pele: 3, roupa: 2 }, 402, F1, 0.9, -1) + arvore(8, 0.95);
  return s;
}

const REALCE = [[62, 80, 664, 118], [280, 402, 90, 108], [566, 440, 134, 72], [322, 398, 86, 112]];
export function cena() {
  const obras = [concreto(), aco(), madeira(), reforma()];
  return `<svg class="cena-svg" viewBox="-40 60 1040 540" aria-hidden="true" focusable="false"><defs><clipPath id="ce"><rect x="-1240" y="-40" width="2500" height="700"/></clipPath><clipPath id="cs"><rect x="-1240" y="-40" width="2500" height="700"/></clipPath></defs>`
    + obras.map((o, i) => `<g class="obra" data-o="${i}"${i ? ' style="display:none"' : ''}>${o}<rect class="rea" x="${REALCE[i][0]}" y="${REALCE[i][1]}" width="${REALCE[i][2]}" height="${REALCE[i][3]}" rx="12"/></g>`).join('')
    + `${tra('chao', `M-1200,${G} H2200`)}<g class="corte" style="display:none">${tra('lin', 'M0,40 V486')}${tra('peso', 'M-6,486 h12 v10 l-6,15 l-6,-15 z')}</g></svg>`;
}
// Fim da página: quatro volumes ainda tracejados no mesmo terreno, com a linha esticada.
export function lote() {
  let s = tra('chao', 'M-600,300 H2000');
  s += tra('tra', 'M120,296 V60 H330 V296 M120,120 H330 M120,178 H330 M120,236 H330 M190,60 V296 M260,60 V296 M380,296 V196 L560,166 L740,196 V296 M470,296 V232 H650 V296 M790,296 V150 L950,186 V296 M830,220 h70 v44 h-70 z M1000,296 V206 H1180 V296 M1000,206 V170 H1090 V206 M1030,230 h44 v34 h-44 z M1106,230 h44 v66 M1106,230 V296');
  s += tra('est', 'M92,300 V262 M352,300 V262 M766,300 V262 M976,300 V262 M1204,300 V262') + tra('lin', 'M92,268 H1204');
  s += pessoa({ pose: 'aponta', mulher: true, cabelo: 'longo', capacete: true, pele: 3, roupa: 2 }, 566, 300, 1) + pessoa({ pose: 'celular', pele: 1, roupa: 4 }, 520, 300, 1);
  return `<svg class="lote" viewBox="0 30 1300 280" aria-hidden="true" focusable="false">${s}</svg>`;
}
const fig = (vb, s) => `<svg class="figura" viewBox="${vb}" aria-hidden="true" focusable="false">${s}</svg>`;
export const PAPEIS = {
  gestor: fig('-16 -100 74 100', pessoa({ pose: 'tablet', mulher: true, cabelo: 'coque', capacete: true, pele: 3, roupa: 1 }, 0, 0)),
  engenheiro: fig('-16 -100 74 100', pessoa({ pose: 'rolo', capacete: true, colete: true, pele: 1, roupa: 2 }, 0, 0)),
  equipe: fig('-14 -100 150 100', pessoa({ pose: 'caixa', capacete: true, colete: true, pele: 4, roupa: 3 }, 6, 0) + pessoa({ pose: 'livre', mulher: true, cabelo: 'longo', capacete: true, colete: true, pele: 2, roupa: 1 }, 56, 0, 0.96) + pessoa({ pose: 'furadeira', capacete: true, colete: true, pele: 1, roupa: 4 }, 90, 0, 1.02)),
  cliente: fig('-16 -100 100 100', pessoa({ pose: 'celular', mulher: true, cabelo: 'crespo', pele: 4, roupa: 4 }, 0, 0, 0.96) + pessoa({ pose: 'livre', grisalho: true, pele: 2, roupa: 5 }, 34, 0, 1, -1)),
};
