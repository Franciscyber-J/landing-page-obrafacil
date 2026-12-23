// Amostra da Central de Ajuda no visual novo: o início (com o filtro por perfil) e um artigo inteiro, com o conteúdo de
// verdade de gestao_obras/ajuda (node bin/publicar.mjs --saida <pasta>).
import fs from 'node:fs';
import path from 'node:path';
import { TODOS, esc, icone, pagina, raiz } from './comum.mjs';

const { lerTexto } = await import(path.join(raiz, 'src/ajuda/texto.js'));
const ICONES = { rocket: 'Rocket', home_work: 'Building2', timeline: 'ChartGantt', assignment: 'ClipboardList', photo_library: 'Camera', report_problem: 'TriangleAlert', fact_check: 'ClipboardCheck', groups: 'Users', payments: 'Banknote', account_balance_wallet: 'Wallet', inventory_2: 'Package', calculate: 'Calculator', visibility: 'Eye', manage_accounts: 'UserCog', route: 'Route' };
const ic = (n, t = 22) => icone(ICONES[n] ?? 'BookOpen', t);
const ler = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const ARTIGO = 'criar-rdo';
// A tela nova de cada passo do artigo (as do site, app 2.0.6). Na Central de verdade, os prints vêm do Storage.
const TELA_DO_PASSO = ['diario', 'rdo_alto', 'rdo', 'equipe', 'assinatura'];

const busca = (c, compacta = '') => `<form class="busca ${compacta}" role="search" onsubmit="return false">${icone('Search', compacta ? 18 : 22)}<input type="search" placeholder="${c.T('ajuda.buscaPlaceholder')}" aria-label="${c.T('ajuda.buscaRotulo')}"></form>`;
const banda = (c) => `<section class="banda"><div><h2>${c.T('ajuda.suporteTitulo')}</h2><p class="txt">${c.T(c.grupo === 'so_whatsapp' ? 'ajuda.suporteTexto' : c.grupo === 'so_chat' ? 'atendimento.ajudaTextoChat' : 'atendimento.ajudaTextoDois')}</p></div>${c.contato}</section>`;

export function central(c, saida) {
  const { T } = c; const indice = ler(path.join(saida, 'ajuda_idiomas', c.cod, 'partes/indice.json'));
  const mod = new Map(indice.modulos.map((m) => [m.id, m]));
  const link = (a) => (a.id === ARTIGO ? c.arq('artigo') : '#');
  const guias = indice.artigos.filter((a) => a.tipo === 'fluxo' && a.prioritario).slice(0, 3);
  const essenciais = indice.artigos.filter((a) => a.tipo !== 'fluxo' && a.prioritario).slice(0, 6);
  if (!essenciais.some((a) => a.id === ARTIGO)) essenciais[5] = indice.artigos.find((a) => a.id === ARTIGO);
  const PERFIS = ['todos', 'gestor', 'equipe', 'cliente'];
  const quantos = (m, p) => indice.artigos.filter((a) => a.modulo === m.id && (p === 'todos' || a.publico.includes(p))).length;
  const corpo = `<main class="leitura"><div class="m">
<section class="topo-pg"><div><h1>${T('ajuda.heroiAntes')} ${T('ajuda.heroiDestaque')}${T('ajuda.heroiDepois')}</h1><p class="txt">${T('ajuda.heroiSubtitulo')}</p>${busca(c)}<div class="sug"><span>${T('ajuda.buscasComuns')}</span>${[1, 2, 3, 4].map((n) => `<button type="button" class="ch">${T(`ajuda.sugestao${n}`)}</button>`).join('')}</div></div>${c.maquete('equipe')}</section>
<section class="bl"><h2>${T('ajuda.comeceTitulo')}</h2><p class="txt">${T('ajuda.comeceSubtitulo')}</p><div class="guias">${guias.map((a) => `<a href="${link(a)}"><small>${icone('Route', 16)}${T('ajuda.tipo_fluxo')}</small><b>${esc(a.titulo)}</b><span>${esc(a.resumo)}</span><em>${T('ajuda.comecar')}${icone('ArrowRight', 17, { className: 'seta' })}</em></a>`).join('')}</div></section>
<section class="bl"><div class="cab2"><div><h2>${T('ajuda.assuntosTitulo')}</h2>${PERFIS.map((p, i) => `<p class="txt" data-perfil="${p}"${i ? ' hidden' : ''}>${T(`ajuda.assuntosPerfil_${p}`)}</p>`).join('')}</div><div class="seg perfis" role="group" aria-label="${T('ajuda.perfilGrupo')}">${PERFIS.map((p, i) => `<button type="button" aria-pressed="${!i}" data-ver="${p}">${T(`ajuda.perfil_${p}`)}</button>`).join('')}</div></div>
<div class="assuntos">${indice.modulos.map((m) => `<a href="#" data-q="${PERFIS.map((p) => quantos(m, p)).join(',')}"><i>${ic(m.icone)}</i><div><b>${esc(m.nome)}</b><span>${esc(m.descricao ?? '')}</span>${PERFIS.map((p, i) => `<small data-perfil="${p}"${i ? ' hidden' : ''}>${T('ajuda.artigos', { count: quantos(m, p) })}</small>`).join('')}</div></a>`).join('')}</div></section>
<section class="bl"><h2>${T('ajuda.essenciaisTitulo')}</h2><p class="txt">${T('ajuda.essenciaisSubtitulo')}</p><div class="linhas">${essenciais.map((a) => `<a href="${link(a)}"><i>${ic(mod.get(a.modulo)?.icone, 19)}</i><span>${esc(a.titulo)}</span>${icone('ChevronRight', 18, { className: 'seta' })}</a>`).join('')}</div></section>
${banda(c)}</div></main>`;
  pagina('central', c, { titulo: `${T('ajuda.titulo')}: ObraFácil`, corpo });
}

export function artigo(c, saida) {
  const { T } = c; const pasta = path.join(saida, 'ajuda_idiomas', c.cod); const indice = ler(path.join(pasta, 'partes/indice.json')); const doc = ler(path.join(pasta, `artigos/${ARTIGO}.json`));
  const porId = new Map(indice.artigos.map((a) => [a.id, a])); const a = porId.get(ARTIGO); const m = indice.modulos.find((x) => x.id === a.modulo); const k = doc.conteudo;
  const pedacos = (l) => l.map((p) => { const t = p.tipo === 'link' ? `<a href="#">${esc(p.texto)}</a>` : esc(p.texto); return p.negrito ? `<strong>${t}</strong>` : t; }).join('');
  const texto = (s) => lerTexto(s).map((b) => (b.tipo === 'lista' ? `<ul>${b.itens.map((i) => `<li>${pedacos(i)}</li>`).join('')}</ul>` : `<p>${pedacos(b.pedacos)}</p>`)).join('');
  const nomes = doc.publico.map((p) => T(`ajuda.publico_${p}`)); const lista = nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} ${T('ajuda.e')} ${nomes.at(-1)}` : nomes[0];
  const doModulo = indice.artigos.filter((x) => x.modulo === a.modulo); const pos = doModulo.findIndex((x) => x.id === a.id); const antes = doModulo[pos - 1], depois = doModulo[pos + 1];
  const rel = doc.relacionados.map((i) => porId.get(i)).filter(Boolean);
  const corpo = `<main class="leitura"><div class="m"><div class="tr">${c.trilha([[T('ajuda.titulo'), c.arq('central')], [esc(m.nome), '#'], [esc(k.titulo)]])}${busca(c, 'comp')}</div>
<header class="cab-art"><a class="mod" href="#">${ic(m.icone, 18)}${esc(m.nome)}</a><h1>${esc(k.titulo)}</h1><p class="txt">${esc(k.resumo)}</p><p class="et"><span>${icone('Users', 16)}${T('ajuda.paraPublico', { lista })}</span><span>${icone('ListOrdered', 16)}${T('ajuda.passos', { count: k.passos.length })}</span></p></header>
<div class="cols"><article><ol class="passos">${k.passos.map((p, i) => `<li id="passo-${i + 1}"><span class="num" aria-hidden="true">${i + 1}</span><div class="pt"><h2>${esc(p.titulo)}</h2>${texto(p.texto)}</div>${TELA_DO_PASSO[i] ? c.fone(TELA_DO_PASSO[i], T('ajuda.printAlt', { n: i + 1, titulo: p.titulo })) : ''}</li>`).join('')}</ol>
<section class="bl"><h2 class="men">${T('ajuda.relacionados')}</h2><div class="linhas">${rel.map((x) => `<a href="#"><i>${ic(indice.modulos.find((y) => y.id === x.modulo)?.icone, 19)}</i><span>${esc(x.titulo)}</span>${icone('ChevronRight', 18, { className: 'seta' })}</a>`).join('')}</div></section>
<nav class="ap" aria-label="${T('ajuda.navegacaoArtigos')}">${antes ? `<a href="#"><small>${icone('ArrowLeft', 16, { className: 'seta' })}${T('ajuda.anterior')}</small>${esc(antes.titulo)}</a>` : '<span></span>'}${depois ? `<a class="px" href="#"><small>${T('ajuda.proximo')}${icone('ArrowRight', 16, { className: 'seta' })}</small>${esc(depois.titulo)}</a>` : ''}</nav></article>
<aside><nav aria-label="${T('ajuda.nesteArtigo')}"><h2>${T('ajuda.nesteArtigo')}</h2><ol>${k.passos.map((p, i) => `<li><a href="#passo-${i + 1}">${i + 1}. ${esc(p.titulo)}</a></li>`).join('')}</ol></nav><div><h2>${T('ajuda.appTitulo')}</h2><p>${T('ajuda.appTexto')}</p><a class="b" href="https://obrafacilapp.expertbr.com" ${c.fora}>${T('ajuda.appBotao')}${icone('ExternalLink', 16)}</a></div><div><h2>${T('ajuda.tambemEm')}</h2><ul class="tam">${TODOS.filter((i) => i.codigo !== c.cod && doc.slugs[i.codigo]).map((i) => `<li lang="${i.codigo}">${i.nome}</li>`).join('')}</ul></div></aside></div>
${banda(c)}</div></main>`;
  pagina('artigo', c, { titulo: `${esc(k.titulo)}: ObraFácil`, corpo });
}
