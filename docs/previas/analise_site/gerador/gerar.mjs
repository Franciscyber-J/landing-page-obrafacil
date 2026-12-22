// Gera a proposta (proposta/index.html, en.html e ar.html) com os textos, preços, telas e a conversa de verdade do site.
// Uso, na raiz do site:  node docs/previas/analise_site/gerador/gerar.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { casa, lote, figura } from './desenho.mjs';
const aqui = path.dirname(fileURLToPath(import.meta.url)); const raiz = path.resolve(aqui, '../../../..'); const sai = path.join(aqui, '../proposta');
const { getPricing } = await import(path.join(raiz, 'src/i18n/pricing.js')); const { PERGUNTAS } = await import(path.join(raiz, 'src/inicio.js')); const L = await import(path.join(raiz, 'src/links.js'));
const conversa = JSON.parse(fs.readFileSync(path.join(aqui, 'conversa.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const IDI = { 'pt-BR': ['index', 'ltr', 'Português'], 'en-US': ['en', 'ltr', 'English'], 'ar-SA': ['ar', 'rtl', 'العربية'] };
const tokens = fs.readFileSync(path.join(raiz, 'src/styles/design-tokens.css'), 'utf8');
// só as variáveis da conversa (claro e escuro), tiradas dos tokens do site
const varsConversa = [...tokens.matchAll(/([^{}]*)\{([^{}]*--conversa-[^{}]*)\}/g)].map(([, sel, corpo]) => {
  const s = sel.replace(/\/\*[\s\S]*?\*\//g, '').trim(); const v = (corpo.replace(/\/\*[\s\S]*?\*\//g, '').match(/--conversa-[\w-]+:[^;]+;/g) || []).join('');
  return `${s}{${v}}`; }).join('\n');
// as fontes vão dentro do CSS: num quadro isolado (artefato), arquivo de fonte separado é bloqueado
const dentro = (css) => css.replace(/url\((?:proposta\/)?fontes\/([\w.-]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(aqui, 'fontes', f)).toString('base64')})`);
let estilo = fs.readFileSync(path.join(aqui, 'estilo.css'), 'utf8'); const arabe = estilo.match(/@font-face\{font-family:SofiaArabe[^}]*\}/)[0]; estilo = estilo.replace(arabe, '');
fs.writeFileSync(path.join(sai, 'arabe.css'), dentro(arabe)); fs.writeFileSync(path.join(sai, '../analise.css'), dentro(fs.readFileSync(path.join(aqui, 'analise.css'), 'utf8'))); fs.copyFileSync(path.join(aqui, 'analise.js'), path.join(sai, '../analise.js'));
fs.writeFileSync(path.join(sai, 'estilo.css'), dentro(estilo) + '\n/* conversa do "antes": a mesma do site */\n' + varsConversa + '\n:root{--sombra-forte:0 22px 30px -20px rgba(4,18,34,.45);--sentido:1;--inicio:left;--fim:right}[dir=rtl]{--sentido:-1;--inicio:right;--fim:left}\n' + conversa.css.replace(/@font-face[^}]*}/g, ''));
fs.copyFileSync(path.join(aqui, 'app.js'), path.join(sai, 'app.js'));

for (const [cod, [arq, dir, nome]] of Object.entries(IDI)) {
  const pasta = (c) => JSON.parse(fs.readFileSync(path.join(raiz, `src/i18n/textos/${c}.json`), 'utf8')); const d = pasta(cod);
  const T = (k, v = {}) => { let x = k.split('.').reduce((o, i) => o?.[i], d); if (typeof x !== 'string') { if (x === undefined) throw new Error(`${cod}: ${k}`); return x; } for (const i in v) x = x.replaceAll(`{{${i}}}`, v[i]); return esc(x.replaceAll('**', '')); };
  const p = getPricing(cod); const num = (n) => (cod === 'en-US' ? '9′2″' : new Intl.NumberFormat(cod === 'ar-SA' ? 'en' : cod, { minimumFractionDigits: 2 }).format(n));
  const tela = (n) => `telas/${cod}/${n}.webp`; const comecar = L.cadastro(cod); const fora = 'target="_blank" rel="noopener"';
  const PARTES = [['cronograma', 'etapas'], ['diario', 'rdo'], ['financeiro', 'financeiro'], ['cliente', 'portal']]; const MARCAS = [[63.5, 11], [60, 32], [68.5, 63], [30.5, 63]];
  // MARCAS: posição no desenho (viewBox -40 60 1040 540), em %
  const it = (id) => `<h3>${T(`recursos.itens.${id}.titulo`)}</h3><p class="txt">${T(`recursos.itens.${id}.texto`)}</p>`;
  const recorte = (n, alt, y, h) => `<div class="tela-r" style="aspect-ratio:720/${h}"><img loading="lazy" src="${tela(n)}" alt="${alt}" width="720" height="1515" style="object-position:0 ${((y / (1515 - h)) * 100).toFixed(1)}%"></div>`;
  const dep = (n) => `<q>${T(`social.test${n}`).replace(/^(&quot;|"|“|«)|(&quot;|"|”|»)$/g, '')}</q>`; const cite = (n) => `<cite>${T(`social.author${n}`)}<small>${T(`social.role${n}`)}</small></cite>`;
  const antes = !/^\D/.test(new Intl.NumberFormat(cod, { style: 'currency', currency: p.currency.toUpperCase() }).format(1)) ? false : true;
  const valor = (v, per) => `<p class="vl"><small>${p.symbol}</small>${v}${per ? `<small class="pe">${per}</small>` : ''}</p>`;
  const dois = (a, m) => `<div data-p="a">${a}</div><div data-p="m" hidden>${m}</div>`; const v = (x) => ({ simbolo: p.symbol, valor: x });
  const plano = (id, cls, pr) => { const its = T(`pricing.${id}.itens`); const l = id === 'obraUnica' ? [its[0], its[1], its[2]] : its.slice(0, 3); const resto = its.slice(3); const an = id === 'gratis' ? [] : T(`pricing.${id}.itensAnual`);
    const nom = id === 'gratis' ? T('pricing.gratis.nome') : dois(T(`pricing.${id}.nomeAnual`), T(`pricing.${id}.nomeMensal`));
    return `<article class="pl ${cls}">${id === 'pro' ? `<p class="selo">${T('pricing.selo')}</p>` : ''}<h3>${nom}</h3><p class="d">${T(`pricing.${id}.desc`)}</p>`
      + (id === 'gratis' ? `<div>${valor('0')}</div><div class="eq"><b>${T('pricing.gratisPreco')}</b></div>` : `<div>${dois(valor(pr.annual, T('pricing.periodAnnual')), valor(pr.monthly, T('pricing.perMonth')))}</div><div class="eq">${dois(`<b>${T('pricing.pro.equivale', v(pr.monthlyEquiv))}</b>${T('pricing.pro.comparacao', v(pr.fromAnnual))}`, T('pricing.renovacao'))}</div>`)
      + l.map((x) => `<p class="q">${esc(x)}</p>`).join('') + `<ul>${resto.map((x) => `<li>${esc(x)}</li>`).join('')}${an.map((x) => `<li data-p="a">${esc(x)}</li>`).join('')}</ul>`
      + (id === 'gratis' ? `<a class="b p" href="${comecar}" ${fora}>${T('pricing.gratis.cta')}</a>` : `<div>${dois(`<a class="b" href="${id === 'pro' ? L.assinarAnual(cod) : L.assinarObraUnicaAnual(cod)}" ${fora}>${T(`pricing.${id}.ctaAnual`)}</a>`, `<a class="b" href="${id === 'pro' ? L.assinarMensal(cod) : L.assinarObraUnicaMensal(cod)}" ${fora}>${T(`pricing.${id}.ctaMensal`)}</a>`)}</div>`) + '</article>'; };
  const nav = `<a href="#recursos">${T('nav.recursos')}</a><a href="#precos">${T('nav.precos')}</a><a href="#perguntas">${T('modelos.nav')}</a><a href="#perguntas">${T('nav.ajuda')}</a>`;
  const logo = `<a class="logo" href="#inicio" aria-label="${T('nav.inicio')}"><img class="c" src="img/logo.webp" alt="" width="420" height="95"><img class="e" src="img/logo-escuro.webp" alt="" width="420" height="95"></a>`;
  const lojas = `<a class="lk" href="${L.googlePlay(cod)}" ${fora}>Google Play</a><a class="lk" href="${L.appStore()}" ${fora}>App Store</a><a class="lk" href="${L.WINDOWS}">Windows</a>`;
  const lua = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>';
  const b = casa({ num });
  const html = `<!doctype html>
<html lang="${cod}" dir="${dir}" data-theme="light">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Proposta do site ObraFácil</title><meta name="description" content="${T('hero.subtitulo')}"><meta name="robots" content="noindex">
<script>(function(){var t=null;try{t=localStorage.getItem('analise:tema')}catch(e){}if(t!=='dark'&&t!=='light')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t)})()</script>
<link rel="icon" href="../img/favicon-novo.svg" type="image/svg+xml"><link rel="stylesheet" href="estilo.css">${dir === 'rtl' ? '<link rel="stylesheet" href="arabe.css">' : ''}</head>
<body id="inicio">
<div class="previa" dir="ltr" lang="pt-BR"><div class="m"><strong>Prévia da proposta. Ainda não é o site.</strong><a href="../index.html">Voltar à análise</a><button type="button" data-tema>Claro ou escuro</button>${Object.entries(IDI).filter(([c]) => c !== cod).map(([c, [a, , n]]) => `<a href="${a}.html" lang="${c}">${n}</a>`).join('')}</div></div>
<header class="topo"><div class="m">${logo}<nav aria-label="${T('nav.navegacao')}">${nav}</nav><span class="lingua">${cod.toUpperCase()}</span><button class="ic tm" type="button" data-tema aria-label="${T('nav.themeToggle')}">${lua}</button><a class="ent" href="${L.login(cod)}" ${fora}>${T('nav.login')}</a><a class="b p" href="${comecar}" ${fora}>${T('nav.comecar')}</a><button class="ic menu" type="button" aria-expanded="false" aria-controls="painel" aria-label="${T('nav.menu')}"><svg width="26" height="26" viewBox="0 0 26 26" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 9h18M4 17h18"/></svg></button></div>
<div class="painel" id="painel" hidden><ul>${nav.replace(/<a/g, '<li><a').replace(/<\/a>/g, '</a></li>')}<li><a href="${L.login(cod)}" ${fora}>${T('nav.login')}</a></li><li class="menor"><a href="#inicio">${T('nav.language')}: ${nome}</a></li><li class="menor"><button type="button" data-tema>${T('nav.themeToggle')}</button></li></ul><a class="b p" href="${comecar}" ${fora}>${T('nav.comecar')}</a></div></header>
<main>
<section class="abre"><div class="m"><h1>${T('hero.titulo')}</h1></div>
<div class="m palco"><div class="g"><div class="lado"><p class="txt">${T('hero.subtitulo')}</p><div class="bts"><a class="b p" href="${comecar}" ${fora}>${T('hero.comecar')}</a><a class="b" href="#precos">${T('hero.verPlanos')}</a></div><p class="nota">${T('hero.semCartao')}</p><div class="baixar"><span>${T('footer.baixar')}</span>${lojas}</div></div>
<div class="cena" dir="ltr">${b.replace('class="casa"', 'class="casa anima"').replace('data-r="0"', 'data-r="0"').replace('class="realce" data-r="0"', 'class="realce on" data-r="0"')}
${MARCAS.map(([x, y], i) => `<button class="marca" type="button" tabindex="-1" aria-hidden="true" aria-current="${!i}" style="left:${x}%;top:${y}%"><span>${i + 1}</span></button>`).join('')}
<figure class="fone" id="tela" role="tabpanel"><img src="${tela('etapas')}" alt="${T('hero.telas.cronograma')}" width="720" height="1515"></figure></div></div></div>
<div class="terra partes"><div class="m"><div class="l" role="tablist" aria-label="${T('hero.camposRotulo')}">${PARTES.map(([c, t], i) => `<button class="parte" type="button" role="tab" aria-controls="tela" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-tela="${tela(t)}" data-alt="${T(`hero.telas.${c}`)}"><i>${i + 1}</i><b>${T(`hero.campos.${c}.rotulo`)}</b><span>${T(`hero.campos.${c}.valor`)}</span></button>`).join('')}</div><div class="fone" aria-hidden="true"><img src="${tela('etapas')}" alt="" width="720" height="1515"></div><p class="legenda">${T('hero.legendaTela')}</p></div></div></section>

<section class="sec cli" id="cliente"><div class="m"><figure class="conv"><figcaption>${T('cliente.antes')}</figcaption>${conversa[cod]}<p class="legenda">${T('cliente.conversaAviso')}</p></figure>
<div class="meio"><h2>${T('cliente.titulo')}</h2><p class="txt">${T('cliente.texto')}</p><ul class="pts">${T('cliente.pontos').map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
<figure class="port"><figcaption>${T('cliente.depois')}</figcaption><div class="fone"><img loading="lazy" src="${tela('portal')}" alt="${T('cliente.telaPortal')}" width="720" height="1515"></div><p class="legenda">${T('hero.legendaTela')}</p></figure></div></section>

<section class="sec rec" id="recursos"><div class="m"><h2>${T('recursos.titulo')}</h2>
<article class="zoom"><div class="fone"><img loading="lazy" src="${tela('etapas')}" alt="" width="720" height="1515"></div><svg class="raio" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 37 L100 .4"/><path d="M0 71.6 L100 99.6"/></svg>${recorte('etapas', T('hero.telas.cronograma'), 540, 572)}<div class="t">${it('cronograma')}</div></article>
<div class="duo"><div><article>${recorte('rdo', T('hero.telas.diario'), 372, 566)}${it('diario')}</article><article>${recorte('checklist', T('recursos.itens.checklists.tela'), 262, 520)}${it('checklists')}</article></div>
<div><article>${recorte('financeiro', T('hero.telas.financeiro'), 408, 768)}${it('financeiro')}</article><article>${recorte('equipe', T('equipe.tela'), 120, 640)}${it('equipe')}</article></div></div>
<ul class="mais">${['compras', 'marca', 'offline', 'aparelhos'].map((i) => `<li>${it(i)}</li>`).join('')}</ul></div></section>

<section class="sec pap" id="equipe"><div class="m"><div class="cab"><h2>${T('equipe.titulo')}</h2><p class="txt">${T('equipe.texto')}</p></div><ul class="gente">${['gestor', 'engenheiro', 'equipe', 'cliente'].map((k) => `<li>${figura(k)}<span class="piso"></span><div><h3>${T(`equipe.papeis.${k}.nome`)}</h3><p class="txt">${T(`equipe.papeis.${k}.desc`)}</p></div></li>`).join('')}</ul></div></section>

<section class="terra dep"><div class="m"><h2>${T('social.title')}</h2><blockquote><p class="gr">${dep(2)}</p>${cite(2)}</blockquote><div class="ou">${[1, 3, 4, 5].map((n) => `<blockquote><p>${dep(n)}</p>${cite(n)}</blockquote>`).join('')}</div><p class="nota" style="margin-top:32px;max-width:none">${T('social.aviso')}</p></div></section>

<section class="sec pre" id="precos"><div class="m"><div class="cab"><h2>${T('pricing.title')}</h2><div class="per" role="group" aria-label="${T('pricing.periodoRotulo')}"><button type="button" aria-pressed="false">${T('pricing.toggleMonthly')}</button><button type="button" aria-pressed="true">${T('pricing.toggleAnnual')}<small>${T('pricing.economia', v(p.annualSavings))}</small></button></div></div>
<div class="planos">${plano('gratis', 'gra')}${plano('obraUnica', 'uni', p.obraUnica)}${plano('pro', 'pro', p)}</div><div class="avs"><p>${T('pricing.renovacao')}</p><p>${T('pricing.lojas')}</p><p>${T('pricing.addons')}</p></div></div></section>

<section class="sec faq" id="perguntas"><div class="m"><div class="esq"><h2>${T('faq.title')}</h2><p class="txt">${T('faq.mais')}</p><a class="b" href="#perguntas">${T('faq.verAjuda')}</a></div><div>${PERGUNTAS.map((n) => `<details><summary>${T(`faq.q${n}`)}<svg viewBox="0 0 20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 10h14"/><path class="v" d="M10 3v14"/></svg></summary><p>${T(`faq.a${n}`)}</p></details>`).join('')}</div></div></section>

<section class="fim"><div class="m"><div class="cab"><h2>${T('chamada.titulo')}</h2><div class="a"><p class="txt">${T('chamada.texto')}</p><a class="b p" href="${comecar}" ${fora}>${T('chamada.acao')}</a><a class="lk" href="#perguntas">${T('chamada.duvida')}</a></div></div>${lote()}</div></section>
</main>
<footer class="terra rodape"><div class="m"><div>${logo}<p class="fr">${T('footer.tagline')}</p></div>
${[['produto', [T('nav.recursos'), '#recursos'], [T('nav.precos'), '#precos'], [T('modelos.nav'), '#perguntas'], [T('footer.help'), '#perguntas']], ['baixar', ['Google Play', L.googlePlay(cod)], ['App Store', L.appStore()], ['Windows', L.WINDOWS]], ['legal', [T('footer.terms'), '#inicio'], [T('footer.privacy'), '#inicio'], [T('cookies.preferencias'), '#inicio']], ['contato', [T('footer.whatsapp'), '#perguntas'], [T('footer.support'), '#perguntas']]].map(([k, ...ls]) => `<div><h2>${T(`footer.${k}`)}</h2><ul>${ls.map(([x, u]) => `<li><a href="${u}"${u[0] === '#' ? '' : ` ${fora}`}>${x}</a></li>`).join('')}</ul></div>`).join('')}
<p class="fimz">© 2026 ObraFácil. ${T('footer.rights')}</p></div></footer>
<a class="sup" href="#perguntas" aria-label="${T('footer.support')}"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 21.5l1.4-4.4A9 9 0 1 1 9 20.6z"/></svg></a>
<script src="app.js"></script></body></html>`;
  fs.writeFileSync(path.join(sai, `${arq}.html`), html); console.log(arq, Math.round(html.length / 1024), 'KB');
}
