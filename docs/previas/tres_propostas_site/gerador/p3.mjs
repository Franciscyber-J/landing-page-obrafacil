// Proposta 3: a obra inteira numa linha do tempo. A linha de hoje fica parada; a obra passa por ela com a rolagem.
import fs from 'node:fs'; import path from 'node:path'; import { contexto, pagina, IDIOMAS, aqui, base } from './comum.mjs'; import * as A from './p3_arte.mjs';
fs.copyFileSync(path.join(aqui, 'p3_estilo.css'), path.join(base, 'proposta_3/estilo.css')); fs.copyFileSync(path.join(aqui, 'p3_app.js'), path.join(base, 'proposta_3/app.js'));
for (const cod of Object.keys(IDIOMAS)) { const c = contexto(cod), { T } = c;
  const it = (id) => `<h3>${T(`recursos.itens.${id}.titulo`)}</h3><p class="txt">${T(`recursos.itens.${id}.texto`)}</p>`;
  const PISTAS = [['cronograma', 'etapas', A.barras()], ['diario', 'rdo', A.dias(cod)], ['financeiro', 'financeiro', A.dinheiro()], ['cliente', 'portal', A.avisos()]];
  const parte = (i, arte, id, rec) => `<article class="parte p${i}" data-corre>${arte}<div class="corpo"><div class="fala">${it(id)}</div>${rec}</div></article>`;
  const plano = (p) => `<article class="pl ${p.id}"><div class="nm"><h3>${p.nome}</h3>${p.selo ? `<p class="selo">${p.selo}</p>` : ''}<p class="d">${p.desc}</p></div><div class="vr">${p.valor}<div class="eq">${p.conta}</div></div>${A.PLANOS[p.id]}<div class="tr">${p.tres.map((x) => `<p class="q">${x}</p>`).join('')}</div><ul>${p.resto}</ul><div class="bt">${p.botao}</div></article>`;
  const corpo = `${c.topo}<div class="hoje" aria-hidden="true"></div><div class="hoje dia" aria-hidden="true"><span></span></div><main>
<section class="abre"><div class="m"><h1>${T('hero.titulo')}</h1></div>
<div class="m meio"><div class="su"><p class="txt">${T('hero.subtitulo')}</p><div class="baixar">${c.lojas}</div></div><div class="ac"><div class="bts">${c.botao(T('hero.comecar'))}<a class="b" href="#precos">${T('hero.verPlanos')}</a></div><p class="legenda">${T('hero.semCartao')}</p></div></div>
<div class="pistas" data-corre="abre" data-zona><div role="tablist" aria-label="${T('hero.camposRotulo')}">${PISTAS.map(([k, t, a], i) => `<button class="pista" type="button" role="tab" aria-controls="tela" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-tela="${c.tela(t)}" data-alt="${T(`hero.telas.${k}`)}"><span class="rot"><b>${T(`hero.campos.${k}.rotulo`)}</b><small>${T(`hero.campos.${k}.valor`)}</small></span>${a}</button>`).join('')}</div>
<figure class="fone" id="tela" role="tabpanel">${c.img('etapas', T('hero.telas.cronograma'))}</figure></div><p class="m legenda dir">${T('hero.legendaTela')}</p></section>

<section class="cli" id="cliente"><div class="m"><h2>${T('cliente.titulo')}</h2><p class="txt gd">${T('cliente.texto')}</p></div>
<div class="tempo2" data-zona><div class="rio a" data-corre>${A.perguntas(300)}<figure class="conv"><figcaption>${T('cliente.antes')}</figcaption>${c.conversa}<p class="legenda">${T('cliente.conversaAviso')}</p></figure></div>
<div class="rio d" data-corre>${A.avisos(120)}<figure class="port"><figcaption>${T('cliente.depois')}</figcaption><div class="dois"><div class="fone">${c.img('portal', T('cliente.telaPortal'), 'loading="lazy"')}</div><div class="fone">${c.img('acesso', T('cliente.telaAcesso'), 'loading="lazy"')}</div></div></figure><ul class="pts">${T('cliente.pontos').map((x) => `<li>${x}</li>`).join('')}</ul></div></div></section>

<section class="rec" id="recursos"><div class="m"><h2>${T('recursos.titulo')}</h2></div><div class="cascata" data-zona>
${parte(0, A.barras(150, 3), 'cronograma', c.recorte('etapas', T('hero.telas.cronograma'), 540, 572))}${parte(1, A.tempo(cod), 'diario', c.recorte('rdo', T('hero.telas.diario'), 372, 566))}${parte(2, A.conferencia(), 'checklists', c.recorte('checklist', T('recursos.itens.checklists.tela'), 262, 520))}${parte(3, A.dinheiro(190, 2400), 'financeiro', c.recorte('financeiro', T('hero.telas.financeiro'), 408, 768))}${parte(4, A.presenca(cod), 'equipe', c.recorte('equipe', T('equipe.tela'), 120, 640))}</div>
<ul class="m mais">${['compras', 'marca', 'offline', 'aparelhos'].map((i) => `<li>${it(i)}</li>`).join('')}</ul></section>

<section class="pap" id="equipe"><div class="m"><h2>${T('equipe.titulo')}</h2><p class="txt gd">${T('equipe.texto')}</p><dl>${['gestor', 'engenheiro', 'equipe', 'cliente'].map((k) => `<div><dt>${T(`equipe.papeis.${k}.nome`)}</dt><dd>${T(`equipe.papeis.${k}.desc`)}</dd></div>`).join('')}</dl></div></section>

<section class="dep"><div class="m"><h2>${T('social.title')}</h2><div class="falas">${[2, 1, 3, 4, 5].map((n) => `<blockquote><p>${c.depo(n)}</p>${c.quem(n)}</blockquote>`).join('')}</div><p class="legenda">${T('social.aviso')}</p></div></section>

<section class="pre" id="precos"><div class="m"><div class="cab"><h2>${T('pricing.title')}</h2>${c.periodo}</div>${c.planos.map(plano).join('')}${c.avisos}</div></section>
<section class="faq" id="perguntas"><div class="m"><h2>${T('faq.title')}</h2><div class="q2">${c.perguntas}</div><p class="ma"><span class="txt">${T('faq.mais')}</span><a class="b" href="#perguntas">${T('faq.verAjuda')}</a></p></div></section>
<section class="fim"><div class="m"><div class="a"><h2>${T('chamada.titulo')}</h2><p class="txt">${T('chamada.texto')}</p>${c.botao(T('chamada.acao'))}${c.duvida}</div><div class="mes" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<i style="--i:${i}">${i + 1}</i>`).join('')}</div></div></section>
</main>${c.rodape}${c.suporte}`;
  pagina(3, c, { fontes: ['archivo'], corpo, scripts: '<script src="app.js"></script>' });
}
