// Proposta 1: a obra em corte, em qualquer sistema construtivo.
import fs from 'node:fs'; import path from 'node:path'; import { contexto, pagina, IDIOMAS, aqui, base } from './comum.mjs'; import { cena, lote, PAPEIS } from './p1_desenho.mjs';
fs.copyFileSync(path.join(aqui, 'p1_estilo.css'), path.join(base, 'proposta_1/estilo.css')); fs.copyFileSync(path.join(aqui, 'p1_app.js'), path.join(base, 'proposta_1/app.js'));
const desenho = cena(); const PARTES = [['cronograma', 'etapas'], ['diario', 'rdo'], ['financeiro', 'financeiro'], ['cliente', 'portal']];
for (const cod of Object.keys(IDIOMAS)) { const c = contexto(cod), { T } = c;
  const it = (id) => `<h3>${T(`recursos.itens.${id}.titulo`)}</h3><p class="txt">${T(`recursos.itens.${id}.texto`)}</p>`;
  const plano = (p, i) => `<article class="pl ${['gra', 'uni', 'pro'][i]}">${p.selo ? `<p class="selo">${p.selo}</p>` : ''}<h3>${p.nome}</h3><p class="d">${p.desc}</p><div>${p.valor}</div><div class="eq">${p.conta}</div>${p.tres.map((x) => `<p class="q">${x}</p>`).join('')}<ul>${p.resto}</ul><div class="bt">${p.botao}</div></article>`;
  const corpo = `${c.topo}<main>
<section class="abre"><div class="m"><h1>${T('hero.titulo')}</h1></div>
<div class="m palco"><div class="g"><div class="lado"><p class="txt">${T('hero.subtitulo')}</p><div class="bts">${c.botao(T('hero.comecar'))}<a class="b" href="#precos">${T('hero.verPlanos')}</a></div><p class="nota">${T('hero.semCartao')}</p><div class="baixar"><span>${T('footer.baixar')}</span>${c.lojas}</div></div>
<div class="cena" dir="ltr">${desenho}<figure class="fone" id="tela" role="tabpanel">${c.img('etapas', T('hero.telas.cronograma'))}</figure></div></div></div>
<div class="terra partes"><div class="m"><div class="l" role="tablist" aria-label="${T('hero.camposRotulo')}">${PARTES.map(([k, t], i) => `<button class="parte" type="button" role="tab" aria-controls="tela" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-tela="${c.tela(t)}" data-alt="${T(`hero.telas.${k}`)}"><b>${T(`hero.campos.${k}.rotulo`)}</b><span>${T(`hero.campos.${k}.valor`)}</span></button>`).join('')}</div><div class="fone" aria-hidden="true">${c.img('etapas')}</div><p class="legenda">${T('hero.legendaTela')}</p></div></div></section>

<section class="sec cli" id="cliente"><div class="m"><figure class="conv"><figcaption>${T('cliente.antes')}</figcaption>${c.conversa}<p class="legenda">${T('cliente.conversaAviso')}</p></figure>
<div class="meio"><h2>${T('cliente.titulo')}</h2><p class="txt">${T('cliente.texto')}</p><ul class="pts">${T('cliente.pontos').map((x) => `<li>${x}</li>`).join('')}</ul></div>
<figure class="port"><figcaption>${T('cliente.depois')}</figcaption><div class="fone">${c.img('portal', T('cliente.telaPortal'), 'loading="lazy"')}</div><p class="legenda">${T('hero.legendaTela')}</p></figure></div></section>

<section class="sec rec" id="recursos"><div class="m"><h2>${T('recursos.titulo')}</h2>
<article class="zoom"><div class="fone">${c.img('etapas', '', 'loading="lazy"')}</div><svg class="raio" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 37 L100 .4"/><path d="M0 71.6 L100 99.6"/></svg>${c.recorte('etapas', T('hero.telas.cronograma'), 540, 572)}<div class="t">${it('cronograma')}</div></article>
<div class="duo"><div><article>${c.recorte('rdo', T('hero.telas.diario'), 372, 566)}${it('diario')}</article><article>${c.recorte('checklist', T('recursos.itens.checklists.tela'), 262, 520)}${it('checklists')}</article></div>
<div><article>${c.recorte('financeiro', T('hero.telas.financeiro'), 408, 768)}${it('financeiro')}</article><article>${c.recorte('equipe', T('equipe.tela'), 120, 640)}${it('equipe')}</article></div></div>
<ul class="mais">${['compras', 'marca', 'offline', 'aparelhos'].map((i) => `<li>${it(i)}</li>`).join('')}</ul></div></section>

<section class="sec pap" id="equipe"><div class="m"><div class="cab"><h2>${T('equipe.titulo')}</h2><p class="txt">${T('equipe.texto')}</p></div><ul class="gente">${['gestor', 'engenheiro', 'equipe', 'cliente'].map((k) => `<li>${PAPEIS[k]}<span class="piso"></span><div><h3>${T(`equipe.papeis.${k}.nome`)}</h3><p class="txt">${T(`equipe.papeis.${k}.desc`)}</p></div></li>`).join('')}</ul></div></section>

<section class="terra dep"><div class="m"><h2>${T('social.title')}</h2><blockquote><p class="gr">${c.depo(2)}</p>${c.quem(2)}</blockquote><div class="ou">${[1, 3, 4, 5].map((n) => `<blockquote><p>${c.depo(n)}</p>${c.quem(n)}</blockquote>`).join('')}</div><p class="nota av">${T('social.aviso')}</p></div></section>

<section class="sec pre" id="precos"><div class="m"><div class="cab"><h2>${T('pricing.title')}</h2>${c.periodo}</div><div class="planos">${c.planos.map(plano).join('')}</div>${c.avisos}</div></section>
<section class="sec faq" id="perguntas"><div class="m"><div class="esq"><h2>${T('faq.title')}</h2><p class="txt">${T('faq.mais')}</p><a class="b" href="#perguntas">${T('faq.verAjuda')}</a></div><div>${c.perguntas}</div></div></section>
<section class="fim"><div class="m"><div class="cab"><h2>${T('chamada.titulo')}</h2><div class="a"><p class="txt">${T('chamada.texto')}</p>${c.botao(T('chamada.acao'))}${c.duvida}</div></div>${lote()}</div></section>
</main>${c.rodape.replace('class="rodape"', 'class="terra rodape"')}${c.suporte}`;
  pagina(1, c, { fontes: ['sofia'], corpo, scripts: '<script src="app.js"></script>' });
}
