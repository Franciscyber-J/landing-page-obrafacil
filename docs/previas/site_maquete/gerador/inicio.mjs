// Página inicial: a maquete abre a conversa e a tela inteira do app fica com o papel principal.
import { pagina } from './comum.mjs';
import { papeis, planos } from './partes.mjs';

// Cada recurso: a vinheta da maquete, a tela do celular, a tela larga e a descrição dela.
const PASSOS = [['cronograma', 'etapas', 'etapas', 'pc_etapas', 'hero.telas.cronograma'], ['diario', 'dia', 'rdo_dia', 'pc_novo_rdo', 'hero.telas.diario'], ['checklists', 'conferir', 'checklist', 'pc_checklists', 'recursos.itens.checklists.tela'], ['financeiro', 'contas', 'financeiro', 'pc_financeiro', 'hero.telas.financeiro'], ['equipe', 'equipe', 'folha', 'pc_folha', 'equipe.tela']];

export function inicio(c) {
  const { T } = c;
  const it = (id) => `<h3>${T(`recursos.itens.${id}.titulo`)}</h3><p class="txt">${T(`recursos.itens.${id}.texto`)}</p>`;
  const passo = ([id, vin, cel, pc, alt]) => `<article class="passo" id="p-${id}"><div class="pas-c">${c.maquete(vin, 'vin', 'aria-hidden="true" loading="lazy"')}${it(id)}</div>${c.aparelhos(cel, pc, T(alt))}</article>`;
  const resposta = (tela, k, pergunta) => `<figure class="resp-t">${c.fone(tela, T(k))}<figcaption>${T(k)}<q>${T(pergunta)}</q></figcaption></figure>`;
  const corpo = `<main>
<section class="abre"><div class="m"><h1>${T('hero.titulo')}</h1>${c.vivo('abre', 'grande')}<div class="pe"><p class="txt">${T('hero.subtitulo')}</p><div class="bts">${c.botao(T('hero.comecar'))}<a class="b" href="#precos">${T('hero.verPlanos')}</a></div><p class="legenda">${T('hero.semCartao')}</p><div class="baixar"><span class="legenda">${T('footer.baixar')}</span>${c.lojas}</div></div></div>
<nav class="m campos" aria-label="${T('hero.camposRotulo')}">${[['cronograma', 'p-cronograma'], ['diario', 'p-diario'], ['financeiro', 'p-financeiro'], ['cliente', 'cliente']].map(([k, h]) => `<a href="#${h}"><b>${T(`hero.campos.${k}.rotulo`)}</b><span>${T(`hero.campos.${k}.valor`)}</span></a>`).join('')}</nav></section>

<section class="cli" id="cliente"><div class="m"><div class="cab"><h2>${T('cliente.titulo')}</h2><p class="txt">${T('cliente.texto')}</p></div>
<div class="tri"><h3 class="an">${T('cliente.antes')}</h3><h3 class="ag">${T('cliente.depois')}</h3><figure class="conv">${c.conversa}<p class="legenda">${T('cliente.conversaAviso')}</p></figure>${resposta('portal', 'cliente.fotosDeHoje', 'cliente.msg1')}${resposta('portal_pisos', 'cliente.andamento', 'cliente.msg2')}</div>
<ul class="pts">${T('cliente.pontos').map((x) => `<li>${x}</li>`).join('')}</ul></div></section>

<section class="rec" id="recursos"><div class="m"><div class="abre-rec"><h2>${T('recursos.titulo')}</h2>${c.vivo('camadas')}</div>
${PASSOS.map(passo).join('\n')}
<ul class="mais campos">${['compras', 'marca', 'offline', 'aparelhos'].map((i) => `<li>${it(i)}</li>`).join('')}</ul></div></section>

<section class="pap" id="equipe"><div class="m"><div class="cab"><h2>${T('equipe.titulo')}</h2><p class="txt">${T('equipe.texto')}</p></div>${papeis(c)}</div></section>

<section class="dep"><div class="m"><h2>${T('social.title')}</h2>${c.fala(2, 'gr')}<div class="ou">${[1, 3, 4, 5].map((n) => c.fala(n)).join('')}</div><p class="legenda">${T('social.aviso')}</p></div></section>

<section class="pre" id="precos"><div class="m"><div class="cab"><h2>${T('pricing.title')}</h2>${c.periodo}</div>${planos(c)}${c.avisos}</div></section>
<section class="faq" id="perguntas"><div class="m"><div class="esq"><h2>${T('faq.title')}</h2><p class="txt">${T('faq.mais')}</p><a class="b" href="${c.arq('central')}">${T('faq.verAjuda')}</a></div><div class="lista">${c.perguntas}</div></div></section>
<section class="fim"><div class="m"><div class="palco lote" aria-hidden="true">${c.maquete('lote', '', 'loading="lazy"')}</div><div class="a"><h2>${T('chamada.titulo')}</h2><p class="txt">${T('chamada.texto')}</p>${c.botao(T('chamada.acao'))}${c.duvida}</div></div></section>
</main>`;
  pagina('index', c, { titulo: 'ObraFácil: a maquete', corpo, em3d: true });
}
