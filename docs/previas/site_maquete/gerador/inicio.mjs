// Página inicial: a maquete branca que se abre com a rolagem.
import { pagina } from './comum.mjs';
import { papeis, planos } from './partes.mjs';

export function inicio(c) {
  const { T } = c;
  const it = (id) => `<h3>${T(`recursos.itens.${id}.titulo`)}</h3><p class="txt">${T(`recursos.itens.${id}.texto`)}</p>`;
  const passo = (id, est, tela, alt) => `<article class="passo" data-cap id="p-${id}">${c.palco(est)}<div class="fala">${c.recorte(tela, alt)}${it(id)}</div></article>`;
  const corpo = `<main>
<section class="abre" data-cap><div class="m"><h1>${T('hero.titulo')}</h1>${c.palco('abre', 'grande')}<div class="pe"><p class="txt">${T('hero.subtitulo')}</p><div class="bts">${c.botao(T('hero.comecar'))}<a class="b" href="#precos">${T('hero.verPlanos')}</a></div><p class="legenda">${T('hero.semCartao')}</p><div class="baixar"><span class="legenda">${T('footer.baixar')}</span>${c.lojas}</div></div></div>
<nav class="m campos" aria-label="${T('hero.camposRotulo')}">${[['cronograma', 'p-cronograma'], ['diario', 'p-diario'], ['financeiro', 'p-financeiro'], ['cliente', 'cliente']].map(([k, h]) => `<a href="#${h}"><b>${T(`hero.campos.${k}.rotulo`)}</b><span>${T(`hero.campos.${k}.valor`)}</span></a>`).join('')}</nav></section>

<section class="cli" id="cliente" data-cap><div class="m"><div class="cab"><h2>${T('cliente.titulo')}</h2><p class="txt">${T('cliente.texto')}</p></div>
<div class="tri"><figure class="conv"><figcaption>${T('cliente.antes')}</figcaption>${c.conversa}<p class="legenda">${T('cliente.conversaAviso')}</p></figure>${c.palco('cliente', 'meio')}<figure class="port"><figcaption>${T('cliente.depois')}</figcaption>${c.fone('portal', T('cliente.telaPortal'))}<p class="legenda">${T('hero.legendaTela')}</p></figure></div>
<ul class="pts">${T('cliente.pontos').map((x) => `<li>${x}</li>`).join('')}</ul></div></section>

<section class="rec" id="recursos"><div class="m"><h2>${T('recursos.titulo')}</h2>
${passo('cronograma', 'etapas', 'etapas', T('hero.telas.cronograma'))}${passo('diario', 'dia', 'rdo', T('hero.telas.diario'))}${passo('checklists', 'conferir', 'checklist', T('recursos.itens.checklists.tela'))}${passo('financeiro', 'contas', 'financeiro', T('hero.telas.financeiro'))}${passo('equipe', 'equipe', 'equipe', T('equipe.tela'))}
<ul class="mais">${['compras', 'marca', 'offline', 'aparelhos'].map((i) => `<li>${it(i)}</li>`).join('')}</ul></div></section>

<section class="pap" id="equipe"><div class="m"><div class="cab"><h2>${T('equipe.titulo')}</h2><p class="txt">${T('equipe.texto')}</p></div>${papeis(c)}</div></section>

<section class="dep"><div class="m"><h2>${T('social.title')}</h2>${c.fala(2, 'gr')}<div class="ou">${[1, 3, 4, 5].map((n) => c.fala(n)).join('')}</div><p class="legenda">${T('social.aviso')}</p></div></section>

<section class="pre" id="precos"><div class="m"><div class="cab"><h2>${T('pricing.title')}</h2>${c.periodo}</div>${planos(c)}${c.avisos}</div></section>
<section class="faq" id="perguntas"><div class="m"><div class="esq"><h2>${T('faq.title')}</h2><p class="txt">${T('faq.mais')}</p><a class="b" href="${c.arq('central')}">${T('faq.verAjuda')}</a></div><div class="lista">${c.perguntas}</div></div></section>
<section class="fim" data-cap><div class="m">${c.palco('lote', 'lote')}<div class="a"><h2>${T('chamada.titulo')}</h2><p class="txt">${T('chamada.texto')}</p>${c.botao(T('chamada.acao'))}${c.duvida}</div></div></section>
</main>`;
  pagina('index', c, { titulo: 'ObraFácil: a maquete', corpo, em3d: true });
}
