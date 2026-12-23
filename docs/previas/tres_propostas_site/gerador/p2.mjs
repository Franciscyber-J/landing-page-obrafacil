// Proposta 2: a maquete branca, em 3D, que se abre com a rolagem.
import fs from 'node:fs'; import path from 'node:path'; import { contexto, pagina, IDIOMAS, aqui, base } from './comum.mjs';
fs.copyFileSync(path.join(aqui, 'p2_estilo.css'), path.join(base, 'proposta_2/estilo.css')); fs.copyFileSync(path.join(aqui, 'p2_cena.js'), path.join(base, 'proposta_2/cena.js'));
const palco = (est, cls = '', grupo = 'main', extra = '') => `<div class="palco ${cls}" data-palco="${est}" data-grupo="${grupo}" ${extra} aria-hidden="true"><img hidden alt="" data-src="reserva/${grupo === 'main' ? (est === 'plano' ? 'plano' : est) : grupo}_TEMA.webp"></div>`;
for (const cod of Object.keys(IDIOMAS)) { const c = contexto(cod), { T } = c;
  const it = (id) => `<h3>${T(`recursos.itens.${id}.titulo`)}</h3><p class="txt">${T(`recursos.itens.${id}.texto`)}</p>`;
  const passo = (id, est, rec) => `<article class="passo" data-cap id="p-${id}">${palco(est)}<div class="fala">${rec}${it(id)}</div></article>`;
  const maq = { gratis: ['pequeno', 'pequeno'], obraUnica: ['plano', 'main'], pro: ['varios', 'varios'] };
  const plano = (p) => `<article class="pl ${p.id}"${p.id === 'obraUnica' ? ' data-cap' : ''}>${palco(maq[p.id][0], 'pq', maq[p.id][1])}<h3>${p.nome}${p.selo ? ` <span class="selo">${p.selo}</span>` : ''}</h3><p class="d">${p.desc}</p><div>${p.valor}</div><div class="eq">${p.conta}</div>${p.tres.map((x) => `<p class="q">${x}</p>`).join('')}<ul>${p.resto}</ul><div class="bt">${p.botao}</div></article>`;
  const corpo = `${c.topo}<main>
<section class="abre" data-cap><div class="m"><h1>${T('hero.titulo')}</h1>${palco('abre', 'grande')}<div class="pe"><p class="txt">${T('hero.subtitulo')}</p><div class="bts">${c.botao(T('hero.comecar'))}<a class="b" href="#precos">${T('hero.verPlanos')}</a></div><p class="legenda">${T('hero.semCartao')}</p><div class="baixar"><span class="legenda">${T('footer.baixar')}</span>${c.lojas}</div></div></div>
<nav class="m campos" aria-label="${T('hero.camposRotulo')}">${[['cronograma', 'p-cronograma'], ['diario', 'p-diario'], ['financeiro', 'p-financeiro'], ['cliente', 'cliente']].map(([k, h]) => `<a href="#${h}"><b>${T(`hero.campos.${k}.rotulo`)}</b><span>${T(`hero.campos.${k}.valor`)}</span></a>`).join('')}</nav></section>

<section class="cli" id="cliente" data-cap><div class="m"><div class="cab"><h2>${T('cliente.titulo')}</h2><p class="txt">${T('cliente.texto')}</p></div>
<div class="tri"><figure class="conv"><figcaption>${T('cliente.antes')}</figcaption>${c.conversa}<p class="legenda">${T('cliente.conversaAviso')}</p></figure>${palco('cliente', 'meio')}<figure class="port"><figcaption>${T('cliente.depois')}</figcaption><div class="fone">${c.img('portal', T('cliente.telaPortal'), 'loading="lazy"')}</div><p class="legenda">${T('hero.legendaTela')}</p></figure></div>
<ul class="pts">${T('cliente.pontos').map((x) => `<li>${x}</li>`).join('')}</ul></div></section>

<section class="rec" id="recursos"><div class="m"><h2>${T('recursos.titulo')}</h2>
${passo('cronograma', 'etapas', c.recorte('etapas', T('hero.telas.cronograma'), 540, 572))}${passo('diario', 'dia', c.recorte('rdo', T('hero.telas.diario'), 372, 566))}${passo('checklists', 'conferir', c.recorte('checklist', T('recursos.itens.checklists.tela'), 262, 520))}${passo('financeiro', 'contas', c.recorte('financeiro', T('hero.telas.financeiro'), 408, 768))}${passo('equipe', 'equipe', c.recorte('equipe', T('equipe.tela'), 120, 640))}
<ul class="mais">${['compras', 'marca', 'offline', 'aparelhos'].map((i) => `<li>${it(i)}</li>`).join('')}</ul></div></section>

<section class="pap" id="equipe"><div class="m"><div class="cab"><h2>${T('equipe.titulo')}</h2><p class="txt">${T('equipe.texto')}</p></div><ul class="gente">${['gestor', 'engenheiro', 'equipe', 'cliente'].map((k, i) => `<li class="papel">${palco('gente', 'laj', `g${i}`)}<h3>${T(`equipe.papeis.${k}.nome`)}</h3><p class="txt">${T(`equipe.papeis.${k}.desc`)}</p></li>`).join('')}</ul></div></section>

<section class="dep"><div class="m"><h2>${T('social.title')}</h2><blockquote class="gr"><p>${c.depo(2)}</p>${c.quem(2)}</blockquote><div class="ou">${[1, 3, 4, 5].map((n) => `<blockquote><p>${c.depo(n)}</p>${c.quem(n)}</blockquote>`).join('')}</div><p class="legenda">${T('social.aviso')}</p></div></section>

<section class="pre" id="precos"><div class="m"><div class="cab"><h2>${T('pricing.title')}</h2>${c.periodo}</div><div class="planos">${c.planos.map(plano).join('')}</div>${c.avisos}</div></section>
<section class="faq" id="perguntas"><div class="m"><div class="esq"><h2>${T('faq.title')}</h2><p class="txt">${T('faq.mais')}</p><a class="b" href="#perguntas">${T('faq.verAjuda')}</a></div><div>${c.perguntas}</div></div></section>
<section class="fim" data-cap><div class="m">${palco('lote', 'lote')}<div class="a"><h2>${T('chamada.titulo')}</h2><p class="txt">${T('chamada.texto')}</p>${c.botao(T('chamada.acao'))}${c.duvida}</div></div></section>
</main>${c.rodape}${c.suporte}`;
  pagina(2, c, { fontes: ['geologica'], corpo, antesDoCorpo: '<canvas id="maquete" aria-hidden="true"></canvas>', scripts: '<script src="../comum/three.min.js"></script><script src="cena.js"></script>' });
}
