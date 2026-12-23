// Amostra dos Modelos grátis no visual novo: a lista inteira e um modelo, com os dados de verdade (src/modelos/dados).
import fs from 'node:fs';
import path from 'node:path';
import { esc, icone, pagina, raiz } from './comum.mjs';

const M = await import(path.join(raiz, 'src/modelos/modelos.js'));
const MODELO = 'alvenaria_vedacao';
const NO_AR = 'https://appobrafacil.expertbr.com';
const dadosDe = (cod) => JSON.parse(fs.readFileSync(path.join(raiz, `src/modelos/dados/${cod}.json`), 'utf8'));
const pdf = (c, m, texto, cls) => `<a class="${cls}" href="${NO_AR}${encodeURI(M.caminhoDoPdf(c.cod, m.slug))}" ${c.fora} type="application/pdf">${icone('Download', 18)}${texto}</a>`;
const nota = (c) => `<p class="legenda">${c.T('modelos.baixarNota', { papel: c.T(`modelos.papel.${M.papelDoIdioma(c.cod)}`) })}</p>`;
const aviso = (c) => `<aside class="tec">${icone('ShieldCheck', 24)}<div><h2>${c.T('modelos.aviso.titulo')}</h2><p>${c.T('modelos.aviso.texto')}</p></div></aside>`;
const noApp = (c) => `<section class="noapp"><h2>${c.T('modelos.app.tituloChecklist')}</h2><ul>${c.T('modelos.app.checklist').map((x) => `<li>${icone('Check', 18)}<span>${esc(x)}</span></li>`).join('')}</ul><p class="txt">${c.T('modelos.app.planosChecklist')}</p><div class="ac">${c.botao(c.T('footer.ctaBtn'))}<p class="legenda">${c.T('modelos.app.nota')}</p></div></section>`;

export function modelos(c) {
  const { T } = c; const dados = dadosDe(c.cod); const diario = M.modeloPeloId(dados, c.cod, M.DIARIO);
  const corpo = `<main class="leitura"><div class="m">${c.trilha([['ObraFácil', c.arq('index')], [T('modelos.nav')]])}
<section class="topo-pg"><div><h1>${T('modelos.indice.titulo')}</h1><p class="txt">${T('modelos.indice.texto')}</p><div class="ac"><a class="b" href="#checklists">${T('modelos.indice.verChecklists')}</a>${c.botao(T('footer.ctaBtn'))}</div></div>${c.maquete('conferir')}</section>
<section class="diario"><div><h2>${T('modelos.diario.nome')}</h2><p class="txt">${T('modelos.indice.diarioTexto')}</p><div class="ac"><a class="b" href="#">${T('modelos.indice.abrir')}${icone('ArrowRight', 18, { className: 'seta' })}</a>${pdf(c, diario, T('modelos.baixar'), 'b')}</div>${nota(c)}</div><div class="folha" aria-hidden="true"><b>${T('modelos.diario.nome')}</b>${M.CAMPOS_DO_DIARIO.filter((x) => !['data', 'avanco'].includes(x.id)).slice(0, 6).map((x) => `<span>${esc(M.rotuloDoApp(dados, x.rotulo))}</span>`).join('')}</div></section>
<section class="bl" id="checklists"><h2>${T('recursos.itens.checklists.titulo')}</h2><p class="txt">${T('modelos.indice.checklistsTexto')}</p><div class="grupos">${M.gruposComModelos(dados, c.cod).map((g) => `<section><h3>${esc(g.nome)}</h3><ul>${g.modelos.map((m) => { const q = M.contagem(m); return `<li><a href="${m.id === MODELO ? c.arq('modelo') : '#'}"><b>${esc(m.nome)}</b><small>${T('modelos.itens', { count: q.itens })}${q.criticos ? ` · ${T('modelos.criticos', { count: q.criticos })}` : ''}</small></a>${pdf(c, m, 'PDF', 'pdf')}</li>`; }).join('')}</ul></section>`).join('')}</div>${aviso(c)}</section>
${noApp(c)}</div></main>`;
  pagina('modelos', c, { titulo: `${T('modelos.nav')}: ObraFácil`, corpo });
}

export function modelo(c) {
  const { T } = c; const dados = dadosDe(c.cod); const m = M.modeloPeloId(dados, c.cod, MODELO); const q = M.contagem(m); const R = ['checklistRespostaConforme', 'checklistRespostaNaoConforme', 'checklistRespostaNaoSeAplica'];
  const outros = M.modelosDoIdioma(dados, c.cod).filter((x) => x.tipo === 'checklist' && x.grupo === m.grupo && x.id !== m.id);
  const corpo = `<main class="leitura"><div class="m">${c.trilha([['ObraFácil', c.arq('index')], [T('modelos.nav'), c.arq('modelos')], [esc(m.nome)]])}
<header class="cab-art"><h1>${T('modelos.checklist.titulo', { nome: m.nome })}</h1><p class="et"><span>${esc(M.nomeDoGrupo(dados, m.grupo))}</span><span>${T('modelos.itens', { count: q.itens })}</span>${q.criticos ? `<span>${T('modelos.criticos', { count: q.criticos })}</span>` : ''}${q.fotos ? `<span>${T('modelos.fotos', { count: q.fotos })}</span>` : ''}</p><p class="txt">${T('modelos.checklist.paraQue')}</p><div class="ac">${pdf(c, m, T('modelos.baixar'), 'b')}${nota(c)}</div></header>
<section class="ficha"><div class="fi-top"><h2>${T('modelos.checklist.itensTitulo')}</h2><p class="resp">${R.map((x) => `<span><i></i>${esc(M.textoDoApp(dados, x))}</span>`).join('')}</p></div><p class="crit"><strong>${T('modelos.checklist.criterio')}:</strong> ${esc(dados.biblioteca.criterio)}</p>
${M.itensPorSecao(m).map((s) => `<h3>${esc(M.textoDoApp(dados, s.chave))}</h3><ol>${s.itens.map((i) => `<li><span class="num">${i.numero}</span><div><p>${esc(i.texto)}</p>${i.critico || i.foto ? `<p class="et">${i.critico ? `<span class="cr">${icone('TriangleAlert', 14)}${esc(M.textoDoApp(dados, 'checklistItemCritico'))}</span>` : ''}${i.foto ? `<span>${icone('Camera', 14)}${esc(M.textoDoApp(dados, 'checklistFotoObrigatoria'))}</span>` : ''}</p>` : ''}</div><span class="cx" aria-hidden="true"><i></i><i></i><i></i></span></li>`).join('')}</ol>`).join('')}</section>${aviso(c)}
<section class="bl"><h2 class="men">${T('modelos.usar.titulo')}</h2><ol class="usar">${T('modelos.usar.checklist').map((x, i) => `<li><span class="num">${i + 1}</span><p>${esc(x)}</p></li>`).join('')}</ol></section>
${noApp(c)}
<section class="bl"><h2 class="men">${T('modelos.outros', { grupo: M.nomeDoGrupo(dados, m.grupo) })}</h2><div class="linhas">${outros.map((x) => `<a href="#"><span>${esc(x.nome)}</span>${icone('ArrowRight', 18, { className: 'seta' })}</a>`).join('')}</div><a class="b" style="margin-top:20px" href="${c.arq('modelos')}">${T('modelos.todos')}</a></section></div></main>`;
  pagina('modelo', c, { titulo: `${esc(m.nome)}: ObraFácil`, corpo });
}
