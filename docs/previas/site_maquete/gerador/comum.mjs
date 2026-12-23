// Base da prévia do site novo (a maquete): textos, preços, idiomas, bandeiras, telas, contato e conversa de verdade do
// site, mais o topo, o menu de idiomas, o atendimento, os cookies e o rodapé, no visual novo.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const aqui = path.dirname(fileURLToPath(import.meta.url));
export const base = path.join(aqui, '..');
export const raiz = path.resolve(aqui, '../../../..');
const do_site = (p) => import(path.join(raiz, 'src', p));
const { getPricing } = await do_site('i18n/pricing.js');
const { PERGUNTAS } = await do_site('inicio.js');
const L = await do_site('links.js');
const { PAISES_SO_WHATSAPP, PAISES_SO_CHAT } = await do_site('atendimento/grupos.js');
export const { IDIOMAS: TODOS } = await do_site('i18n/idiomas.js');
const conversas = JSON.parse(fs.readFileSync(path.join(aqui, 'conversa.json'), 'utf8'));

// Ícones do lucide, os mesmos do site (a pasta node_modules fica fora do repositório).
const exigir = createRequire(path.join(process.env.MODULOS ?? path.join(raiz, 'node_modules'), 'x.js'));
const { createElement } = exigir('react'); const { renderToStaticMarkup } = exigir('react-dom/server'); const lucide = exigir('lucide-react');
export const icone = (nome, size = 22, extra = {}) => renderToStaticMarkup(createElement(lucide[nome], { size, 'aria-hidden': true, strokeWidth: 1.9, ...extra })).replace(/ class="[^"]*"/, extra.className ? ` class="${extra.className}"` : '');

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Os 4 idiomas da prévia: sufixo do arquivo, direção e nome curto.
export const PREVIA = { 'pt-BR': ['', 'ltr'], 'en-US': ['-en', 'ltr'], 'ar-SA': ['-ar', 'rtl'], 'ja-JP': ['-ja', 'ltr'] };
export const arquivo = (pagina, cod) => (pagina === 'index' ? (PREVIA[cod][0].slice(1) || 'index') : pagina + PREVIA[cod][0]) + '.html';
const fora = 'target="_blank" rel="noopener"';
// Textos que o site ainda não tem, nos 29 idiomas (entram em src/i18n/textos na troca do site).
const NOVOS = JSON.parse(fs.readFileSync(path.join(aqui, 'textos_novos.json'), 'utf8'));
// Telas com foto atrás da barra de status: a hora e os ícones em branco.
const COM_CAPA = JSON.parse(fs.readFileSync(path.join(aqui, 'telas.json'), 'utf8')).comCapa;

// Sinal, wi-fi e bateria, um jeito para o iPhone e outro para o Android.
const ICONES_DA_BARRA = `<svg class="ic-i" viewBox="0 0 68 12" fill="currentColor"><rect y="7.5" width="3" height="4.5" rx=".9"/><rect x="4.7" y="5.2" width="3" height="6.8" rx=".9"/><rect x="9.4" y="2.7" width="3" height="9.3" rx=".9"/><rect x="14.1" width="3" height="12" rx=".9"/><path d="M31 2.4c2.4 0 4.6.9 6.2 2.5l1.2-1.2A10.4 10.4 0 0 0 31 .6a10.4 10.4 0 0 0-7.4 3.1l1.2 1.2A8.8 8.8 0 0 1 31 2.4Zm0 3.7c1.4 0 2.7.5 3.7 1.4l1.2-1.2A7 7 0 0 0 31 4.4a7 7 0 0 0-4.9 1.9l1.2 1.2c1-.9 2.300-1.4 3.700-1.400Zm2.300 2.900L31 11.500 28.700 9a3.300 3.300 0 0 1 4.600 0Z"/><rect x="44.600" y=".600" width="20" height="10.800" rx="3.300" fill="none" stroke="currentColor" stroke-opacity=".45"/><rect x="46.200" y="2.200" width="16.800" height="7.600" rx="1.900"/><path d="M66 4.200c.900.300 1.500 1 1.500 1.800S66.900 7.500 66 7.800Z" fill-opacity=".5"/></svg><svg class="ic-a" viewBox="0 0 56 14" fill="currentColor"><path d="M9 12.700 0 3.700a12.700 12.700 0 0 1 18 0Z"/><path d="M36 .600v12.100H23.900Z"/><rect x="42" y="3" width="11.500" height="8" rx="2.400"/><rect x="54.200" y="5.200" width="1.500" height="3.600" rx=".7"/></svg>`;

export function contexto(cod) {
  const [, dir] = PREVIA[cod]; const idioma = TODOS.find((i) => i.codigo === cod); const pais = idioma.pais;
  const d = JSON.parse(fs.readFileSync(path.join(raiz, `src/i18n/textos/${cod}.json`), 'utf8'));
  const cru = (k) => NOVOS[cod]?.[k] ?? k.split('.').reduce((o, i) => o?.[i], d);
  const T = (k, v = {}) => {
    let x = cru(k); if (x === undefined && 'count' in v) { const r = new Intl.PluralRules(cod).select(v.count); x = cru(`${k}_${r}`) ?? cru(`${k}_other`); }
    if (x === undefined) throw new Error(`${cod}: ${k}`); if (typeof x !== 'string') return x;
    for (const i in v) x = x.replaceAll(`{{${i}}}`, typeof v[i] === 'number' ? new Intl.NumberFormat(cod, { numberingSystem: 'latn' }).format(v[i]) : v[i]);
    return esc(x.replaceAll('**', ''));
  };
  const p = getPricing(cod); const v = (x) => ({ simbolo: p.symbol, valor: x }); const comecar = L.cadastro(cod);
  const c = { cod, dir, idioma, T, p, fora, comecar, entrar: L.login(cod), arq: (pg) => arquivo(pg, cod) };
  c.dois = (a, m) => `<span data-p="a" hidden>${a}</span><span data-p="m">${m}</span>`;
  c.botao = (texto, cls = 'p') => `<a class="b ${cls}" href="${comecar}" ${fora}>${texto}</a>`;
  // Cada tela em claro e escuro: o CSS mostra a do tema da página.
  const img = (n, alt, w, h) => ['claro', 'escuro'].map((t) => `<img class="t-${t}" src="telas/${cod}/${n}_${t}.webp" alt="${alt}" width="${w}" height="${h}" loading="lazy" decoding="async">`).join('');
  // Os aparelhos (inicio.css): o celular com a tela inteira, e o notebook com a tela larga do app.
  c.fone = (n, alt = '', so = '') => `<div class="cel${so && ` ${so}`}${COM_CAPA.includes(n) ? ' capa' : ''}"><div class="cel-c"><div class="cel-t">${img(n, alt, 786, 1704)}<div class="cel-s" aria-hidden="true"><b>12:00</b><span>${ICONES_DA_BARRA}</span></div><i class="cel-m"></i><i class="cel-g"></i></div></div></div>`;
  c.nota = (n, alt = '') => `<div class="note"><div class="note-t"><div>${img(n, alt, 1920, 1200)}</div></div><div class="note-b"></div></div>`;
  // No computador, o notebook com o celular na frente; no celular e no tablet, só o celular.
  c.aparelhos = (cel, pc, alt) => `<div class="apar duplo">${c.nota(pc, alt)}${c.fone(cel, alt)}</div>`;
  c.lojas = `<a class="lk" href="${L.googlePlay(cod)}" ${fora}>Google Play</a><a class="lk" href="${L.appStore()}" ${fora}>App Store</a><a class="lk" href="${L.WINDOWS}">Windows</a>`;
  c.links = { play: L.googlePlay(cod), apple: L.appStore(), windows: L.WINDOWS };

  // Contato pelo país, como no site (src/atendimento/grupos.js): só WhatsApp, só a conversa com o Max, ou os dois.
  const so = PAISES_SO_WHATSAPP.includes(pais), soChat = PAISES_SO_CHAT.includes(pais); const zap = L.linkWhatsApp(d.whatsapp.message);
  c.grupo = so ? 'so_whatsapp' : soChat ? 'so_chat' : 'os_dois'; c.zap = zap;
  const max = (t, cls = 'lk') => `<button type="button" class="${cls}" data-max>${t}</button>`; const wpp = (t, cls = 'lk') => `<a class="${cls}" href="${zap}" ${fora}>${t}</a>`;
  c.duvida = `<div class="duv">${so ? wpp(T('chamada.duvida')) : `${max(T('atendimento.chamadaDuvida'))}${soChat ? '' : wpp(T('chamada.whatsapp'))}`}</div>`;
  c.contato = so ? wpp(T('ajuda.suporteBotao'), 'b') : max(T('atendimento.conversar'), 'b');
  c.conversa = conversas[cod];

  const nav = [[`${c.arq('index')}#recursos`, T('nav.recursos')], [`${c.arq('index')}#precos`, T('nav.precos')], [c.arq('modelos'), T('modelos.nav')], [c.arq('central'), T('nav.ajuda')]];
  c.logo = `<a class="logo" href="${c.arq('index')}" aria-label="${T('nav.inicio')}"><img class="t-claro" src="marca/logo.webp" alt="" width="420" height="95"><img class="t-escuro" src="marca/logo-escuro.webp" alt="" width="420" height="95"></a>`;
  c.bandeira = (i, w = 24) => `<img class="band" src="bandeiras/${i.pais.toLowerCase()}.svg" alt="" width="${w}" height="${Math.round(w * .72)}">`;
  c.idiomas = (pg) => `<ul class="linguas">${TODOS.map((i) => { const tem = PREVIA[i.codigo]; const dentro = `${c.bandeira(i)}<span>${i.nome}</span>${i.codigo === cod ? icone('Check', 17) : ''}`; const cur = i.codigo === cod ? ' aria-current="true"' : ''; return `<li>${tem ? `<a href="${arquivo(pg, i.codigo)}" lang="${i.codigo}"${cur}>${dentro}</a>` : `<button type="button" lang="${i.codigo}" data-so-no-site>${dentro}</button>`}</li>`; }).join('')}</ul>`;
  const temas = `${icone('Moon', 20, { className: 't-claro' })}${icone('Sun', 20, { className: 't-escuro' })}`;
  c.topo = (pg) => `<header class="topo"><div class="barra">${c.logo}<nav aria-label="${T('nav.navegacao')}">${nav.map(([h, t]) => `<a href="${h}"${(pg === 'central' || pg === 'artigo') && h === c.arq('central') || (pg === 'modelos' || pg === 'modelo') && h === c.arq('modelos') ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
<button type="button" class="lingua" data-abre="idiomas" aria-expanded="false" aria-controls="idiomas" aria-label="${T('nav.chooseLanguage')}: ${idioma.nome}">${c.bandeira(idioma)}<span>${idioma.curto}</span>${icone('ChevronDown', 15)}</button><button class="ic tm" type="button" data-tema aria-label="${T('nav.themeToggle')}">${temas}</button><a class="ent" href="${c.entrar}" ${fora}>${T('nav.login')}</a>${c.botao(T('nav.comecar'))}<button class="ic menu" type="button" data-abre="painel" aria-expanded="false" aria-controls="painel" aria-label="${T('nav.menu')}">${icone('Menu', 24)}</button></div>
<div class="janela painel" id="painel" hidden><ul>${nav.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}<li><a href="${c.entrar}" ${fora}>${T('nav.login')}</a></li></ul><div class="par"><button type="button" class="b" data-abre="idiomas">${c.bandeira(idioma)}<span>${idioma.nome}</span></button><button type="button" class="b" data-tema>${temas}<span class="t-claro">${T('nav.darkMode')}</span><span class="t-escuro">${T('nav.lightMode')}</span></button></div>${c.botao(T('nav.comecar'))}</div>
<div class="janela idiomas" id="idiomas" role="dialog" aria-label="${T('nav.chooseLanguage')}" hidden><p class="jt">${T('nav.chooseLanguage')}<button type="button" class="ic" data-fecha aria-label="${T('popup.fechar')}">${icone('X', 20)}</button></p>${c.idiomas(pg)}<p class="so-site" lang="pt-BR" dir="ltr" role="status" hidden>Nesta prévia abrem o português, o inglês, o árabe e o japonês. No site, os 29.</p></div></header>`;

  c.painelMax = (extra = '') => `<section class="janela max" ${extra} role="dialog" aria-modal="false" aria-label="${T('atendimento.painelTitulo')}"><header><span class="av">${icone('Sparkles', 20)}</span><div><h2>${T('atendimento.painelTitulo')}</h2><p>${T('atendimento.painelSubtitulo')}</p></div><button type="button" class="ic" data-fecha aria-label="${T('atendimento.fechar')}">${icone('X', 20)}</button></header><p class="aviso">${T('atendimento.aviso')} <a href="#">${T('atendimento.avisoLink')}</a></p>${c.grupo === 'os_dois' ? `<p class="outro">${T('atendimento.preferirWhatsapp')} <a href="${zap}" ${fora}>${T('atendimento.abrirWhatsapp')}</a></p>` : ''}<div class="msgs"><p class="msg">${T('atendimento.boasVindas')}</p></div><form onsubmit="return false"><label class="sl">${T('atendimento.campoRotulo')}</label><textarea rows="1" aria-label="${T('atendimento.campoRotulo')}" placeholder="${T('atendimento.campoDica')}"></textarea><button type="submit" class="ic env" aria-label="${T('atendimento.enviar')}">${icone('SendHorizontal', 20)}</button></form><p class="rec">${T('atendimento.recaptcha')} <a href="https://policies.google.com/privacy?hl=${cod}" ${fora}>${T('atendimento.recaptchaPrivacidade')}</a> · <a href="https://policies.google.com/terms?hl=${cod}" ${fora}>${T('atendimento.recaptchaTermos')}</a></p></section>`;
  c.suporte = so ? `<a class="sup" href="${zap}" ${fora} aria-label="${T('whatsapp.tooltip')}">${icone('MessageCircle', 25)}<span>${T('whatsapp.tooltip')}</span></a>` : `<button type="button" class="sup" data-max aria-haspopup="dialog" aria-label="${T('atendimento.abrir')}">${icone('MessagesSquare', 25)}<span>${T('atendimento.abrir')}</span></button>${c.painelMax('id="max" hidden')}`;
  c.avisoCookies = (extra = 'id="cookies" hidden') => `<section class="janela cookies" ${extra} role="region" aria-label="${T('cookies.titulo')}"><div><p class="jt">${T('cookies.titulo')}</p><p>${T('cookies.texto')} <a href="#">${T('cookies.saibaMais')}</a></p></div><div class="par"><button type="button" class="b" data-cookies>${T('cookies.recusar')}</button><button type="button" class="b" data-cookies>${T('cookies.aceitar')}</button></div></section>`;

  const depo = (n) => `<q>${T(`social.test${n}`).replace(/^(&quot;|"|“|«|「)|(&quot;|"|”|»|」)$/g, '')}</q>`;
  c.fala = (n, cls = '') => `<blockquote class="${cls}"><p>${depo(n)}</p><cite>${T(`social.author${n}`)}<small>${T(`social.role${n}`)}</small></cite></blockquote>`;
  c.perguntas = PERGUNTAS.map((n) => `<details><summary>${T(`faq.q${n}`)}<svg viewBox="0 0 20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 10h14"/><path class="v" d="M10 3v14"/></svg></summary><p>${T(`faq.a${n}`)}</p></details>`).join('');
  c.periodo = `<div class="seg per" role="group" aria-label="${T('pricing.periodoRotulo')}"><button type="button" aria-pressed="true">${T('pricing.toggleMonthly')}</button><button type="button" aria-pressed="false">${T('pricing.toggleAnnual')}<small>${T('pricing.economia', v(p.annualSavings))}</small></button></div>`;
  c.avisos = `<div class="avs"><p>${T('pricing.renovacao')}</p><p>${T('pricing.lojas')}</p><p>${T('pricing.addons')}</p></div>`;
  const valor = (x, per) => `<span class="vl"><small>${p.symbol}</small>${x}${per ? `<small class="pe">${per}</small>` : ''}</span>`;
  c.planos = [['gratis', null], ['obraUnica', p.obraUnica], ['pro', p]].map(([id, pr]) => { const its = T(`pricing.${id}.itens`); const an = pr ? T(`pricing.${id}.itensAnual`) : [];
    return { id, nomeSimples: pr ? T(`pricing.${id}.nomeMensal`) : T('pricing.gratis.nome'), nome: pr ? c.dois(T(`pricing.${id}.nomeAnual`), T(`pricing.${id}.nomeMensal`)) : T('pricing.gratis.nome'), desc: T(`pricing.${id}.desc`), selo: id === 'pro' ? `<span class="selo" data-p="m">${T('pricing.maisEscolhido')}</span><span class="selo txto" data-p="a" hidden>${T('pricing.selo')}</span>` : '',
      valor: pr ? c.dois(valor(pr.annual, T('pricing.periodAnnual')), valor(pr.monthly, T('pricing.perMonth'))) : valor('0'),
      conta: pr ? c.dois(`<b>${T('pricing.pro.equivale', v(pr.monthlyEquiv))}</b>${T('pricing.pro.comparacao', v(pr.fromAnnual))}`, T('pricing.renovacao')) : `<b>${T('pricing.gratisPreco')}</b>`,
      tres: its.slice(0, 3).map(esc), resto: its.slice(3).map((x) => `<li>${esc(x)}</li>`).join('') + an.map((x) => `<li data-p="a" hidden>${esc(x)}</li>`).join(''),
      botao: pr ? c.dois(`<a class="b${id === 'pro' ? ' p' : ''}" href="${id === 'pro' ? L.assinarAnual(cod) : L.assinarObraUnicaAnual(cod)}" ${fora}>${T(`pricing.${id}.ctaAnual`)}</a>`, `<a class="b${id === 'pro' ? ' p' : ''}" href="${id === 'pro' ? L.assinarMensal(cod) : L.assinarObraUnicaMensal(cod)}" ${fora}>${T(`pricing.${id}.ctaMensal`)}</a>`) : c.botao(T('pricing.gratis.cta'), '') }; });

  const li = (u, t) => `<li><a href="${u}"${/^https/.test(u) ? ` ${fora}` : ''}>${t}</a></li>`;
  const contatos = [...(soChat ? [] : [li(zap, T('footer.whatsapp'))]), ...(so ? [] : [`<li><button type="button" data-max>${T('atendimento.conversar')}</button></li>`]), li('#', T('footer.support'))].join('');
  c.rodape = (pg) => `<footer class="rodape"><div class="m"><div class="marca">${c.logo}<p class="fr">${T('footer.tagline')}</p><p class="legenda">${T('footer.language')}</p><button type="button" class="b lg" data-abre="idiomas">${c.bandeira(idioma)}<span>${idioma.nome}</span>${icone('ChevronDown', 16)}</button></div>${[['produto', nav.map(([h, t]) => li(h, t)).join('')], ['baixar', li(L.googlePlay(cod), 'Google Play') + li(L.appStore(), 'App Store') + li(L.WINDOWS, 'Windows')], ['legal', `${li('#', T('footer.terms'))}${li('#', T('footer.privacy'))}<li><button type="button" data-abre-cookies>${T('cookies.preferencias')}</button></li>`], ['contato', contatos]].map(([k, ls]) => `<nav aria-label="${T(`footer.${k}`)}"><h2>${T(`footer.${k}`)}</h2><ul>${ls}</ul></nav>`).join('')}<p class="fimz">© 2026 ObraFácil. ${T('footer.rights')}</p></div></footer>`;
  c.trilha = (its) => `<nav class="trilha" aria-label="${T('ajuda.trilha')}"><ol>${its.map(([t, h]) => `<li>${h ? `<a href="${h}">${t}</a>` : `<span aria-current="page">${t}</span>`}</li>`).join('')}</ol></nav>`;
  // O lugar vivo da maquete: a própria tela, no fluxo, e a imagem pronta para quem não tem movimento, 3D ou script.
  c.vivo = (n, cls = '') => `<div class="palco vivo ${cls}" data-palco="${n}" aria-hidden="true">${c.maquete(n, '', n === 'abre' ? '' : 'loading="lazy"')}<canvas></canvas></div>`;
  // Nas páginas de leitura a maquete é uma imagem pronta: nada de 3D onde a pessoa veio ler.
  c.maquete = (n, cls = 'maq', extra = '') => ['claro', 'escuro'].map((t) => `<img class="t-${t} ${cls}" src="reserva/${n}_${t}.webp" alt="" ${extra}>`).join('');
  return c;
}

// A conversa do "antes" usa as cores do aplicativo de mensagens de cada país (src/styles/design-tokens.css).
const cruas = fs.readFileSync(path.join(raiz, 'src/styles/design-tokens.css'), 'utf8');
export function gravarBase() {
  const limpo = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
  const vars = [...cruas.matchAll(/([^{}]*)\{([^{}]*--conversa-[^{}]*)\}/g)].map(([, sel, corpo]) => `${limpo(sel).trim()}{${(limpo(corpo).match(/--conversa-[\w-]+:[^;]+;/g) || []).join('')}}`).join('\n');
  fs.writeFileSync(path.join(base, 'estilo.css'), `${['estilo.css', 'inicio.css'].map((a) => fs.readFileSync(path.join(aqui, a), 'utf8')).join('\n')}\n/* a conversa do "antes": a mesma do site, no aplicativo de mensagens de cada país */\n${vars}\n:root{--sombra-forte:0 22px 30px -20px rgba(4,18,34,.4);--sentido:1;--inicio:left;--fim:right}[dir=rtl]{--sentido:-1;--inicio:right;--fim:left}\n${conversas.css.replace(/@font-face[^}]*}/g, '')}`);
  for (const a of ['base.js', 'cena.js']) fs.copyFileSync(path.join(aqui, a), path.join(base, a));
}

export function pagina(pg, c, { titulo, corpo, em3d = false }) {
  const barra = `<div class="previa" dir="ltr" lang="pt-BR"><strong>Prévia</strong><div class="seg" role="group" aria-label="Ver como">${[['iphone', 'iPhone'], ['android', 'Android'], ['computador', 'Computador']].map(([v, n]) => `<button type="button" data-como="${v}" aria-pressed="false">${n}</button>`).join('')}</div><a href="opcoes.html">Peças</a></div>`;
  const html = `<!doctype html>
<html lang="${c.cod}" dir="${c.dir}" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${titulo}</title><meta name="description" content="${c.T('hero.subtitulo')}"><meta name="robots" content="noindex">
<script>(function(){var t=null;try{t=localStorage.getItem('previa:tema')}catch(e){}if(t!=='dark'&&t!=='light')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t);${em3d ? "if(!/[?&](parado|sem3d)/.test(location.search)&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)&&window.WebGLRenderingContext)document.documentElement.classList.add('espera-3d')" : ''}})()</script>
<link rel="icon" href="marca/simbolo.svg" type="image/svg+xml"><link rel="stylesheet" href="fontes/letras.css">${c.dir === 'rtl' ? '<link rel="stylesheet" href="fontes/arabe.css">' : ''}${c.cod === 'ja-JP' ? '<link rel="stylesheet" href="fontes/japones.css">' : ''}<link rel="stylesheet" href="estilo.css"></head>
<body id="inicio" data-pagina="${pg}">
${barra}
${c.topo(PREVIA[c.cod] && pg !== 'opcoes' ? pg : 'index')}
${corpo}
${c.rodape(pg)}${c.suporte}${c.avisoCookies()}
<script src="base.js"></script>${em3d ? '<script src="three.min.js"></script><script src="cena.js"></script>' : ''}</body></html>`;
  const arq = pg === 'opcoes' ? 'opcoes.html' : arquivo(pg, c.cod);
  fs.writeFileSync(path.join(base, arq), html); console.log(arq, Math.round(html.length / 1024), 'KB');
}
