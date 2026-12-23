// Pedaços que aparecem no início e também na página de opções.
export const papeis = (c, linha = true) => `<ul class="gente${linha ? ' com-linha' : ''}">${['gestor', 'engenheiro', 'equipe', 'cliente'].map((k, i) => `<li class="papel">${c.palco('gente', 'laj', `g${i}`)}<h3>${c.T(`equipe.papeis.${k}.nome`)}</h3><p class="txt">${c.T(`equipe.papeis.${k}.desc`)}</p></li>`).join('')}</ul>`;

// Os planos em forma de tempo (da proposta 3), no chão da maquete: 30 dias para conhecer, uma obra por vez, várias juntas.
const TEMPO = {
  gratis: `<div class="tp trinta" aria-hidden="true">${'<i></i>'.repeat(30)}</div>`,
  obraUnica: '<div class="tp uma" aria-hidden="true"><i></i></div>',
  pro: `<div class="tp varias" aria-hidden="true">${[[0, 52], [58, 42], [16, 62], [5, 34], [46, 48]].map(([a, b], i) => `<i style="inset-inline-start:${a}%;width:${b}%;top:${[0, 0, 13, 26, 26][i]}px"></i>`).join('')}</div>`,
};
const MAQ = { gratis: ['pequeno', 'pequeno'], obraUnica: ['plano', 'main'], pro: ['varios', 'varios'] };
export const planos = (c, tempo = false) => `<div class="planos">${c.planos.map((p) => `<article class="pl ${p.id}"${p.id === 'obraUnica' ? ' data-cap' : ''}>${c.palco(MAQ[p.id][0], 'pq', MAQ[p.id][1])}${tempo ? TEMPO[p.id] : ''}<h3>${p.nome}${p.selo ? ` <span class="selo">${p.selo}</span>` : ''}</h3><p class="d">${p.desc}</p><div>${p.valor}</div><div class="eq">${p.conta}</div>${p.tres.map((x) => `<p class="q">${x}</p>`).join('')}<ul>${p.resto}</ul><div class="bt">${p.botao}</div></article>`).join('')}</div>`;
