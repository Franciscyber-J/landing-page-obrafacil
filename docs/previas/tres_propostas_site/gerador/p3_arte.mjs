// Proposta 3: os gráficos da linha do tempo. Um dia = 12 px. Cada faixa sai em duas camadas: o que já foi e o que falta.
// Nada de palavra dentro. Tudo desenhado da esquerda para a direita; no árabe e no hebraico a faixa inteira é espelhada no CSS.
const D = 12, N = 280; const r = (n) => Math.round(n * 10) / 10;
let sem = 7; const rnd = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }; const semente = (n) => { sem = n; };
export const LARG = D * N;
const svg = (h, s, w = LARG) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" focusable="false">${s}</svg>`;
const duas = (cls, h, s, w) => `<div class="faixa ${cls}" style="--h:${h}px" aria-hidden="true"><div class="cam falta"><div class="mov">${svg(h, s, w)}</div></div></div>`;  // a camada "feito" é copiada pelo app.js
// folga: dias da semana em que não se trabalha (0 = domingo)
export const folgas = (cod) => (cod === 'ar-SA' ? [5, 6] : cod === 'hi-IN' ? [0] : [0, 6]);

const ETAPAS = [[4, 34, 0], [26, 40, 1], [54, 62, 0], [92, 52, 2], [122, 46, 1], [128, 66, 0], [158, 44, 2], [176, 58, 1], [206, 48, 0], [214, 40, 2], [242, 34, 1]];
export function barras(h = 96, linhas = 3) { const p = h / linhas, g = p * 0.62; return duas('barras', h, ETAPAS.map(([a, d, l]) => `<rect class="ba" x="${a * D}" y="${r((l % linhas) * p + (p - g) / 2)}" width="${d * D}" height="${r(g)}" rx="${r(g / 2)}"/>`).join('')); }
export function dias(cod, h = 96) { semente(11); const f = folgas(cod); let s = ''; for (let d = 0; d < N; d++) { const q = rnd(); if (f.includes((d + 3) % 7)) { s += `<circle class="fo" cx="${d * D + 6}" cy="${h - 6}" r="1.6"/>`; continue; } const chuva = q < 0.09; const a = chuva ? h * 0.2 : h * (0.42 + 0.34 * Math.sin((d / N) * Math.PI) + 0.2 * rnd()); s += `<rect class="di" x="${d * D + 3}" y="${r(h - a)}" width="6" height="${r(a)}" rx="3"/>`; } return duas('dias', h, s); }
const curva = (x) => { const t = x / LARG; return 1 / (1 + Math.exp(-8 * (t - 0.4))); };
export function dinheiro(h = 96, w = LARG) { semente(5); let real = `M0,${h}`, plano = ''; for (let x = 0; x <= w; x += D * 7) { const v = curva((x * LARG) / w) * (h - 12) + 2; const y = Math.max(4, Math.min(h, h - v * (0.94 + 0.1 * rnd()))); real += ` V${r(y)} H${Math.min(w, x + D * 7)}`; } for (let x = 0; x <= w; x += 24) plano += `${x ? 'L' : 'M'}${x},${r(h - curva((x * LARG) / w) * (h - 12) - 5)} `; return duas('dinheiro', h, `<path class="ar" d="${real} V${h} Z"/><path class="pl-l" d="${plano}"/>`, w); }
export function avisos(h = 96) { let s = `<path class="fi" d="M0,${h / 2} H${LARG}"/>`; for (let d = 6; d < N; d += 6) s += `<circle class="po" cx="${d * D}" cy="${h / 2}" r="${d % 30 === 0 ? 13 : 7}"/>`; return duas('avisos', h, s); }
export function perguntas(h = 96) { semente(23); let s = ''; let d = 3; while (d < N) { const n = 1 + Math.floor(rnd() * 4); for (let i = 0; i < n; i++) s += `<circle class="po" cx="${r(d * D + rnd() * 60)}" cy="${r(14 + rnd() * (h - 28))}" r="${r(4 + rnd() * 6)}"/>`; d += 2 + Math.floor(rnd() * 9); } return duas('perg', h, s); }
// três respostas do checklist (conforme, não conforme, não se aplica), como no app
export function conferencia(n = 40) { const h = 124, p = 62; let s = ''; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const x = i * p + 31, y = j * p + 31, k = (i * 7 + j * 3) % 17; const g = k === 5 ? 'M-7,-7 L7,7 M7,-7 L-7,7' : k === 11 ? 'M-8,0 H8' : 'M-8,0 L-2.5,6 L8.5,-6'; s += `<g transform="translate(${x} ${y})"><circle class="ro${k === 5 ? ' nao' : ''}" r="22"/><path class="gl" d="${g}"/></g>`; } return duas('confere', h, s, n * p); }
export function presenca(cod, linhas = 6) { semente(31); const f = folgas(cod), p = 24, h = linhas * p; let s = ''; for (let d = 0; d < 120; d++) { const folga = f.includes((d + 3) % 7); for (let l = 0; l < linhas; l++) { if (folga) { s += `<circle class="fo" cx="${d * p + 12}" cy="${l * p + 12}" r="1.8"/>`; continue; } const q = rnd(); s += `<rect class="${q < 0.13 ? 'au' : 'pr'}" x="${d * p + 3}" y="${l * p + 3}" width="18" height="${q > 0.92 ? 9 : 18}" rx="4"/>`; } } return duas('presenca', h, s, 120 * p); }
// tempo: sol, nuvem e chuva, um por dia, sobre a altura da equipe
export function tempo(cod) { semente(17); const f = folgas(cod), p = 44, h = 150, n = 66; let s = ''; for (let d = 0; d < n; d++) { const x = d * p + 22; if (f.includes((d + 3) % 7)) { s += `<circle class="fo" cx="${x}" cy="${h - 6}" r="2"/>`; continue; } const q = rnd(), ch = q < 0.16, nu = q < 0.4; const a = ch ? 22 : 44 + rnd() * 48; s += `<rect class="di" x="${x - 12}" y="${r(h - a)}" width="24" height="${r(a)}" rx="6"/>`; s += ch ? `<g class="ce" transform="translate(${x} 18)"><path d="M-10,5 a6,6 0 0 1 1,-12 a8,8 0 0 1 15,2 a5,5 0 0 1 2,10 z M-6,11 l-2,6 M1,11 l-2,6 M8,11 l-2,6"/></g>` : nu ? `<g class="ce" transform="translate(${x} 22)"><path d="M-10,5 a6,6 0 0 1 1,-12 a8,8 0 0 1 15,2 a5,5 0 0 1 2,10 z"/></g>` : `<g class="ce" transform="translate(${x} 20)"><circle r="5.5"/><path d="M0,-10 v-4 M0,10 v4 M-10,0 h-4 M10,0 h4 M-7,-7 l-3,-3 M7,7 l3,3 M-7,7 l-3,3 M7,-7 l3,-3"/></g>`; } return duas('dias tempo', h, s, n * p); }
// os planos como tempo: 30 dias; uma obra de cada vez; várias juntas
export const PLANOS = {
  gratis: `<div class="gp trinta" aria-hidden="true">${'<i></i>'.repeat(30)}</div>`,
  obraUnica: '<div class="gp uma" aria-hidden="true"><i></i></div>',
  pro: `<div class="gp varias" aria-hidden="true">${[[0, 46], [9, 70], [22, 44], [34, 66], [4, 58], [52, 48]].map(([a, b]) => `<i style="inset-inline-start:${a}%;width:${b}%"></i>`).join('')}</div>`,
};
