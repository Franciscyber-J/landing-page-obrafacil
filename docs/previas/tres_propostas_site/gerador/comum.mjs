// Base das três propostas: textos, preços, telas, links e conversa de verdade do site, mais a moldura da página.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const aqui = path.dirname(fileURLToPath(import.meta.url)); export const base = path.join(aqui, '..'); export const raiz = path.resolve(aqui, '../../../..');
const { getPricing } = await import(path.join(raiz, 'src/i18n/pricing.js')); const { PERGUNTAS } = await import(path.join(raiz, 'src/inicio.js')); const L = await import(path.join(raiz, 'src/links.js')); const { PAISES_SO_WHATSAPP, PAISES_SO_CHAT } = await import(path.join(raiz, 'src/atendimento/grupos.js'));
const conversas = JSON.parse(fs.readFileSync(path.join(aqui, 'conversa.json'), 'utf8'));
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const IDIOMAS = { 'pt-BR': ['index', 'ltr', 'Português'], 'en-US': ['en', 'ltr', 'English'], 'ar-SA': ['ar', 'rtl', 'العربية'], 'ja-JP': ['ja', 'ltr', '日本語'] };
const fora = 'target="_blank" rel="noopener"';

export function contexto(cod) {
  const [arq, dir, nome] = IDIOMAS[cod]; const d = JSON.parse(fs.readFileSync(path.join(raiz, `src/i18n/textos/${cod}.json`), 'utf8'));
  const T = (k, v = {}) => { let x = k.split('.').reduce((o, i) => o?.[i], d); if (x === undefined) throw new Error(`${cod}: ${k}`); if (typeof x !== 'string') return x; for (const i in v) x = x.replaceAll(`{{${i}}}`, v[i]); return esc(x.replaceAll('**', '')); };
  const p = getPricing(cod); const v = (x) => ({ simbolo: p.symbol, valor: x }); const comecar = L.cadastro(cod);
  const tela = (n) => `../comum/telas/${cod}/${n}.webp`;
  const c = { cod, arq, dir, nome, T, p, tela, fora, comecar, entrar: L.login(cod), dois: (a, m) => `<span data-p="a">${a}</span><span data-p="m" hidden>${m}</span>` };
  c.botao = (texto, cls = 'p') => `<a class="b ${cls}" href="${comecar}" ${fora}>${texto}</a>`;
  c.img = (n, alt = '', extra = '') => `<img src="${tela(n)}" alt="${alt}" width="720" height="1515" ${extra}>`;
  c.recorte = (n, alt, y, h, cls = '') => `<div class="tela-r ${cls}" style="aspect-ratio:720/${h}"><img loading="lazy" src="${tela(n)}" alt="${alt}" width="720" height="1515" style="object-position:0 ${((y / (1515 - h)) * 100).toFixed(1)}%"></div>`;
  c.lojas = `<a class="lk" href="${L.googlePlay(cod)}" ${fora}>Google Play</a><a class="lk" href="${L.appStore()}" ${fora}>App Store</a><a class="lk" href="${L.WINDOWS}">Windows</a>`;
  // contato pelo país, como no site (src/atendimento/grupos.js): só WhatsApp, só a conversa com o Max, ou os dois
  const pais = cod.slice(-2); const so = PAISES_SO_WHATSAPP.includes(pais); const soChat = PAISES_SO_CHAT.includes(pais); const zap = L.linkWhatsApp(d.whatsapp.message);
  c.duvida = `<div class="duv">${so ? `<a class="lk" href="${zap}" ${fora}>${T('chamada.duvida')}</a>` : `<a class="lk" href="#perguntas">${T('atendimento.chamadaDuvida')}</a>${soChat ? '' : `<a class="lk" href="${zap}" ${fora}>${T('chamada.whatsapp')}</a>`}`}</div>`;
  const contatos = [...(soChat ? [] : [[T('footer.whatsapp'), zap]]), ...(so ? [] : [[T('atendimento.conversar'), '#perguntas']]), [T('footer.support'), '#perguntas']];
  c.nav = [['recursos', T('nav.recursos')], ['precos', T('nav.precos')], ['perguntas', T('modelos.nav')], ['perguntas', T('nav.ajuda')]].map(([h, t]) => `<a href="#${h}">${t}</a>`).join('');
  c.logo = `<a class="logo" href="#inicio" aria-label="${T('nav.inicio')}"><img class="c" src="../comum/marca/logo.webp" alt="" width="420" height="95"><img class="e" src="../comum/marca/logo-escuro.webp" alt="" width="420" height="95"></a>`;
  c.conversa = conversas[cod];
  c.depo = (n) => `<q>${T(`social.test${n}`).replace(/^(&quot;|"|“|«|「)|(&quot;|"|”|»|」)$/g, '')}</q>`; c.quem = (n) => `<cite>${T(`social.author${n}`)}<small>${T(`social.role${n}`)}</small></cite>`;
  c.perguntas = PERGUNTAS.map((n) => `<details><summary>${T(`faq.q${n}`)}<svg viewBox="0 0 20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 10h14"/><path class="v" d="M10 3v14"/></svg></summary><p>${T(`faq.a${n}`)}</p></details>`).join('');
  c.periodo = `<div class="per" role="group" aria-label="${T('pricing.periodoRotulo')}"><button type="button" aria-pressed="false">${T('pricing.toggleMonthly')}</button><button type="button" aria-pressed="true">${T('pricing.toggleAnnual')}<small>${T('pricing.economia', v(p.annualSavings))}</small></button></div>`;
  c.avisos = `<div class="avs"><p>${T('pricing.renovacao')}</p><p>${T('pricing.lojas')}</p><p>${T('pricing.addons')}</p></div>`;
  const valor = (x, per) => `<span class="vl"><small>${p.symbol}</small>${x}${per ? `<small class="pe">${per}</small>` : ''}</span>`;
  c.planos = [['gratis', null], ['obraUnica', p.obraUnica], ['pro', p]].map(([id, pr]) => { const its = T(`pricing.${id}.itens`); const an = pr ? T(`pricing.${id}.itensAnual`) : [];
    return { id, nome: pr ? c.dois(T(`pricing.${id}.nomeAnual`), T(`pricing.${id}.nomeMensal`)) : T('pricing.gratis.nome'), desc: T(`pricing.${id}.desc`), selo: id === 'pro' ? T('pricing.selo') : '',
      valor: pr ? c.dois(valor(pr.annual, T('pricing.periodAnnual')), valor(pr.monthly, T('pricing.perMonth'))) : valor('0'),
      conta: pr ? c.dois(`<b>${T('pricing.pro.equivale', v(pr.monthlyEquiv))}</b>${T('pricing.pro.comparacao', v(pr.fromAnnual))}`, T('pricing.renovacao')) : `<b>${T('pricing.gratisPreco')}</b>`,
      tres: its.slice(0, 3).map(esc), resto: its.slice(3).map((x) => `<li>${esc(x)}</li>`).join('') + an.map((x) => `<li data-p="a">${esc(x)}</li>`).join(''),
      botao: pr ? c.dois(`<a class="b" href="${id === 'pro' ? L.assinarAnual(cod) : L.assinarObraUnicaAnual(cod)}" ${fora}>${T(`pricing.${id}.ctaAnual`)}</a>`, `<a class="b" href="${id === 'pro' ? L.assinarMensal(cod) : L.assinarObraUnicaMensal(cod)}" ${fora}>${T(`pricing.${id}.ctaMensal`)}</a>`) : c.botao(T('pricing.gratis.cta')) }; });
  const lua = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>';
  c.topo = `<header class="topo"><div class="m">${c.logo}<nav aria-label="${T('nav.navegacao')}">${c.nav}</nav><span class="lingua">${cod.toUpperCase()}</span><button class="ic tm" type="button" data-tema aria-label="${T('nav.themeToggle')}">${lua}</button><a class="ent" href="${c.entrar}" ${fora}>${T('nav.login')}</a>${c.botao(T('nav.comecar'))}<button class="ic menu" type="button" aria-expanded="false" aria-controls="painel" aria-label="${T('nav.menu')}"><svg width="26" height="26" viewBox="0 0 26 26" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 9h18M4 17h18"/></svg></button></div>
<div class="painel" id="painel" hidden><ul>${c.nav.replace(/<a/g, '<li><a').replace(/<\/a>/g, '</a></li>')}<li><a href="${c.entrar}" ${fora}>${T('nav.login')}</a></li><li class="menor"><a href="#inicio">${T('nav.language')}: ${nome}</a></li><li class="menor"><button type="button" data-tema>${T('nav.themeToggle')}</button></li></ul>${c.botao(T('nav.comecar'))}</div></header>`;
  c.colunas = [['produto', [T('nav.recursos'), '#recursos'], [T('nav.precos'), '#precos'], [T('modelos.nav'), '#perguntas'], [T('footer.help'), '#perguntas']], ['baixar', ['Google Play', L.googlePlay(cod)], ['App Store', L.appStore()], ['Windows', L.WINDOWS]], ['legal', [T('footer.terms'), '#inicio'], [T('footer.privacy'), '#inicio'], [T('cookies.preferencias'), '#inicio']], ['contato', ...contatos]].map(([k, ...ls]) => `<div><h2>${T(`footer.${k}`)}</h2><ul>${ls.map(([x, u]) => `<li><a href="${u}"${u[0] === '#' ? '' : ` ${fora}`}>${x}</a></li>`).join('')}</ul></div>`).join('');
  c.rodape = `<footer class="rodape"><div class="m"><div>${c.logo}<p class="fr">${T('footer.tagline')}</p></div>${c.colunas}<p class="fimz">© 2026 ObraFácil. ${T('footer.rights')}</p></div></footer>`;
  c.suporte = `<a class="sup" href="#perguntas" aria-label="${T('footer.support')}"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 21.5l1.4-4.4A9 9 0 1 1 9 20.6z"/></svg></a>`;
  return c;
}

const cruas = fs.readFileSync(path.join(raiz, 'src/styles/design-tokens.css'), 'utf8');
export function gravarBase() {
  const vars = [...cruas.matchAll(/([^{}]*)\{([^{}]*--conversa-[^{}]*)\}/g)].map(([, sel, corpo]) => `${sel.replace(/\/\*[\s\S]*?\*\//g, '').trim()}{${(corpo.replace(/\/\*[\s\S]*?\*\//g, '').match(/--conversa-[\w-]+:[^;]+;/g) || []).join('')}}`).join('\n');
  fs.writeFileSync(path.join(base, 'comum/base.css'), `${fs.readFileSync(path.join(aqui, 'base.css'), 'utf8')}\n/* a conversa do "antes": a mesma do site, no aplicativo de mensagens de cada país */\n${vars}\n:root{--sombra-forte:0 22px 30px -20px rgba(4,18,34,.4);--sentido:1;--inicio:left;--fim:right}[dir=rtl]{--sentido:-1;--inicio:right;--fim:left}\n${conversas.css.replace(/@font-face[^}]*}/g, '')}`);
  fs.copyFileSync(path.join(aqui, 'base.js'), path.join(base, 'comum/base.js'));
}
export function pagina(n, c, { fontes, corpo, antesDoCorpo = '', scripts = '', cabeca = '' }) {
  const html = `<!doctype html>
<html lang="${c.cod}" dir="${c.dir}" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Proposta ${n} do site ObraFácil</title><meta name="description" content="${c.T('hero.subtitulo')}"><meta name="robots" content="noindex">
<script>(function(){var t=null;try{t=localStorage.getItem('analise:tema')}catch(e){}if(t!=='dark'&&t!=='light')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t)})()</script>
<link rel="icon" href="../comum/marca/simbolo.svg" type="image/svg+xml">${[...fontes, ...(c.dir === 'rtl' ? ['arabe'] : []), ...(c.cod === 'ja-JP' ? ['japones'] : [])].map((f) => `<link rel="stylesheet" href="../comum/fontes/${f}.css">`).join('')}<link rel="stylesheet" href="../comum/base.css"><link rel="stylesheet" href="estilo.css">${cabeca}</head>
<body id="inicio">${antesDoCorpo}
<div class="previa" dir="ltr" lang="pt-BR"><div class="m"><strong>Prévia da proposta ${n}. Ainda não é o site.</strong><a href="../index.html">Ver as três</a><button type="button" data-tema>Claro ou escuro</button>${Object.entries(IDIOMAS).filter(([k]) => k !== c.cod).map(([k, [a, , t]]) => `<a href="${a}.html" lang="${k}">${t}</a>`).join('')}</div></div>
${corpo}
<script src="../comum/base.js"></script>${scripts}</body></html>`;
  fs.writeFileSync(path.join(base, `proposta_${n}`, `${c.arq}.html`), html); console.log(`proposta_${n}/${c.arq}.html`, Math.round(html.length / 1024), 'KB');
}
