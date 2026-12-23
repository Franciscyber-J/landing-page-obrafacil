#!/usr/bin/env node
// Retrato dos endereços: a proteção do site para o Google numa troca de visual (ou em qualquer mudança grande).
//
// O retrato guarda, de cada página pronta, o que o Google lê: título, descrição, endereço canônico, as versões nos
// outros idiomas (hreflang), os dados estruturados, o tamanho do texto, os links para dentro do
// site e os botões que contam conversão, mais os endereços
// do sitemap, o robots.txt, os redirecionamentos do .htaccess e as páginas do llms.txt. A comparação acusa o que sumiu
// ou mudou. Página nova não é erro: sai numa lista à parte.
//
//   node ferramentas/paginas/retrato.mjs gravar [pasta do dist] [arquivo]     grava o retrato (padrão: retrato/no-ar.json.br)
//   node ferramentas/paginas/retrato.mjs comparar [pasta do dist] [arquivo]   confere o dist contra o retrato
//   node ferramentas/paginas/retrato.mjs no-ar [arquivo]                      confere os sitemaps do site no ar contra o retrato
//   node ferramentas/paginas/retrato.mjs copiar-ar <arquivo>                  baixa página por página do site NO AR (uns 10 minutos,
//                                                                             só leitura) e grava o retrato dele, com os textos
//   node ferramentas/paginas/retrato.mjs textos <pasta do dist> <arquivo>     frases que as páginas no ar têm e as novas não têm
//
// Antes de publicar uma troca: gerar o site de hoje (main) com o conteúdo de hoje, "gravar"; gerar o site novo com o
// mesmo conteúdo, "comparar" sem problema; e "no-ar", para saber que o retrato é mesmo o do site publicado.

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { SITE } from '../../src/seo/paginas.js';
import { decodificar, enderecoDoArquivo, lerPagina, lerSitemap } from './conferir.mjs';
import { SITEMAP_DE_IDIOMA } from '../../src/seo/sitemap.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..');
export const RETRATO = path.join(AQUI, 'retrato', 'no-ar.json.br');

const resumo = (texto) => createHash('sha256').update(texto).digest('hex').slice(0, 12);
// Dados estruturados na mesma ordem de chaves, sem a data da montagem do site.
function dadosEmOrdem(v) {
    if (Array.isArray(v)) return v.map(dadosEmOrdem);
    if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, dadosEmOrdem(v[k])]));
    return v;
}
const tiposDosDados = (blocos) => blocos.flatMap((b) => JSON.parse(b)['@graph'] ?? []).map((x) => [x['@type']].flat().join('+')).sort();

// Botões que contam conversão (data-conversao), por tipo.
function contarConversoes(html) {
    const n = {};
    for (const m of html.matchAll(/\sdata-conversao="([^"]+)"/g)) n[m[1]] = (n[m[1]] ?? 0) + 1;
    return n;
}

function paginasDe(dist, pasta = dist) {
    return fs.readdirSync(pasta, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(pasta, e.name);
        return e.isDirectory() ? paginasDe(dist, p) : e.name.endsWith('.html') ? [path.relative(dist, p)] : [];
    });
}

// Regras do .htaccess que levam um endereço a outro (301, 302, 410), sem os comentários.
export function redirecionamentos(texto) {
    return texto.split('\n').map((l) => l.trim()).filter((l) => /^(Redirect(Match|Permanent|Temp)?|RewriteRule|ErrorDocument)\b/i.test(l));
}

function retratoDaPagina(html) {
    const p = lerPagina(html);
    return {
        idioma: p.lang, titulo: p.titulo, descricao: p.descricao, canonico: p.canonicais, noindex: p.noindex,
        idiomas: resumo(JSON.stringify(p.alternativos.map((a) => `${a.hreflang} ${a.href}`).sort())), nIdiomas: p.alternativos.length,
        dados: resumo(JSON.stringify(p.jsonld.map((b) => dadosEmOrdem(JSON.parse(b))))), tipos: tiposDosDados(p.jsonld),
        h1: p.h1, letras: p.texto.length, links: p.links.map((l) => l.slice(SITE.length)).sort(), pdfs: p.pdfs.length,
        conversoes: contarConversoes(html),
    };
}

// O que a pessoa lê na página (e os textos de figura e de leitor de tela), trecho por trecho. O texto partido por
// <span> (títulos animados) volta inteiro: só o começo e o fim de bloco separam um trecho do outro.
const EM_LINHA = /^\/?(?:a|abbr|b|bdi|br|em|i|small|span|strong|sub|sup|u|wbr|mark|time)$/i;
export function frasesDaPagina(html) {
    const corpo = html.slice(html.indexOf('<div id="root"')).replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/g, ' ').replace(/<!--[\s\S]*?-->/g, '');
    const limpo = (s) => decodificar(s).replace(/[\s\u00a0]+/g, ' ').trim();
    const frases = new Set();
    for (const m of corpo.matchAll(/\s(?:alt|aria-label|placeholder|title)="([^"]+)"/g)) frases.add(limpo(m[1]));
    for (const f of corpo.replace(/<(\/?[a-z0-9]+)\b[^>]*>/gi, (_, nome) => (EM_LINHA.test(nome) ? (/^br$/i.test(nome) ? ' ' : '') : '\n')).split('\n')) frases.add(limpo(f));
    return [...frases].filter((f) => /[\p{L}\p{N}]/u.test(f));
}

export function tirarRetrato(dist) {
    const paginas = {};
    for (const relativo of paginasDe(dist).sort()) {
        if (relativo === 'index.html') continue; // o molde da entrada: não é uma página do site
        paginas[enderecoDoArquivo(relativo).slice(SITE.length)] = retratoDaPagina(fs.readFileSync(path.join(dist, relativo), 'utf8'));
    }
    const sitemap = fs.readdirSync(dist).filter((n) => SITEMAP_DE_IDIOMA.test(n)).sort()
        .flatMap((n) => lerSitemap(fs.readFileSync(path.join(dist, n), 'utf8')).map((e) => e.loc.slice(SITE.length)));
    const htaccess = {};
    for (const e of fs.readdirSync(dist, { withFileTypes: true })) {
        const a = path.join(dist, e.name, '.htaccess');
        if (e.isDirectory() && fs.existsSync(a)) htaccess[e.name] = redirecionamentos(fs.readFileSync(a, 'utf8'));
    }
    const geral = path.join(RAIZ, 'hospedagem', '.htaccess');
    if (fs.existsSync(geral)) htaccess['/'] = redirecionamentos(fs.readFileSync(geral, 'utf8'));
    return {
        paginas, sitemap, htaccess,
        robots: fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8'),
        llms: [...fs.readFileSync(path.join(dist, 'llms.txt'), 'utf8').matchAll(/\]\((https:[^)]+)\)/g)].map((m) => m[1]),
    };
}

const MESMOS = { titulo: 'título', descricao: 'descrição', idioma: 'idioma', noindex: 'noindex', idiomas: 'versões nos outros idiomas (hreflang)', dados: 'dados estruturados' };

// Tudo o que o site de hoje tem e o novo perdeu ou mudou. aceitos: mudanças combinadas, {campo: [trecho do endereço]}; a
// medição de um botão é o campo "conversoes:<tipo>", e "@inicio" quer dizer a página inicial de cada idioma.
export function compararRetratos(antes, depois, { aceitos = {} } = {}) {
    const problemas = [];
    const aceito = (campo, url) => (aceitos[campo] ?? []).some((t) => (t === '@inicio' ? /^\/[a-z]{2}-[a-z]{2}\/$/.test(url) : url.includes(t)));
    for (const [url, a] of Object.entries(antes.paginas)) {
        const d = depois.paginas[url];
        if (!d) {
            problemas.push(`${decodeURI(url)}: a página sumiu`);
            continue;
        }
        for (const [campo, nome] of Object.entries(MESMOS)) {
            if (a[campo] === d[campo] || aceito(campo, url)) continue;
            const eram = campo === 'dados' ? ` (${a.tipos.join(', ')} → ${d.tipos.join(', ')})` : campo.startsWith('idiomas') ? ` (${a.nIdiomas} → ${d.nIdiomas})` : `: "${a[campo]}" → "${d[campo]}"`;
            problemas.push(`${decodeURI(url)}: mudou ${nome}${eram}`);
        }
        if (JSON.stringify(a.canonico) !== JSON.stringify(d.canonico)) problemas.push(`${decodeURI(url)}: canônico ${a.canonico} → ${d.canonico}`);
        if (a.h1 && !d.h1) problemas.push(`${decodeURI(url)}: ficou sem h1`);
        if (d.letras < a.letras * 0.9 && !aceito('letras', url)) problemas.push(`${decodeURI(url)}: o texto encolheu (${a.letras} → ${d.letras} letras)`);
        const tem = new Set(d.links);
        const perdidos = a.links.filter((l) => !tem.has(l) && !aceito('links', url));
        if (perdidos.length) problemas.push(`${decodeURI(url)}: perdeu ${perdidos.length} link(s): ${perdidos.slice(0, 3).map(decodeURI).join(', ')}`);
        for (const tipo of Object.keys(a.conversoes ?? {})) if (!d.conversoes?.[tipo] && !aceito(`conversoes:${tipo}`, url)) problemas.push(`${decodeURI(url)}: perdeu a medição "${tipo}"`);
        if (d.pdfs < a.pdfs) problemas.push(`${decodeURI(url)}: perdeu PDF (${a.pdfs} → ${d.pdfs})`);
    }
    const noSitemap = new Set(depois.sitemap);
    for (const url of antes.sitemap) if (!noSitemap.has(url)) problemas.push(`${decodeURI(url)}: saiu do sitemap`);
    for (const [pasta, regras] of Object.entries(antes.htaccess)) {
        const agora = new Set(depois.htaccess[pasta] ?? []);
        for (const r of regras) if (!agora.has(r)) problemas.push(`.htaccess de ${pasta}: sumiu "${r}"`);
    }
    if (antes.robots !== depois.robots) problemas.push('robots.txt mudou');
    const doLlms = new Set(depois.llms);
    for (const url of antes.llms) if (!doLlms.has(url)) problemas.push(`llms.txt: perdeu ${decodeURI(url)}`);
    const novas = Object.keys(depois.paginas).filter((u) => !antes.paginas[u]);
    return { problemas, novas };
}

// No arquivo, cada endereço de link vira um número (os mesmos se repetem em milhares de páginas).
export function guardarRetrato(arquivo, r) {
    const lista = []; const numero = new Map();
    const de = (l) => { if (!numero.has(l)) { numero.set(l, lista.length); lista.push(l); } return numero.get(l); };
    const paginas = Object.fromEntries(Object.entries(r.paginas).map(([u, p]) => [u, { ...p, links: p.links.map(de).sort((x, y) => x - y) }]));
    const texto = Buffer.from(JSON.stringify({ ...r, lista, paginas }));
    fs.writeFileSync(arquivo, zlib.brotliCompressSync(texto, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_LGWIN]: 24, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: texto.length } }));
}

export function lerRetrato(arquivo) {
    const { lista, paginas, ...resto } = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(arquivo)).toString('utf8'));
    for (const p of Object.values(paginas)) p.links = p.links.map((n) => lista[n]).sort();
    return { ...resto, paginas };
}

// Os endereços dos sitemaps publicados (só leitura, 30 arquivos).
async function sitemapsNoAr() {
    const ler = async (u) => {
        const r = await fetch(u, { headers: { 'user-agent': 'conferencia-do-site' } });
        const texto = await r.text();
        if (!r.ok || !texto.startsWith('<?xml')) throw new Error(`${u}: resposta ${r.status}, sem o sitemap`);
        return texto;
    };
    const indice = [...(await ler(`${SITE}/sitemap.xml`)).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const todos = [];
    for (const u of indice) {
        todos.push(...lerSitemap(await ler(u)).map((e) => e.loc.slice(SITE.length)));
        await new Promise((ok) => setTimeout(ok, 400));
    }
    return todos;
}

// O retrato do site no ar, página por página: as do sitemap e as que não vão para o Google (as do retrato guardado).
// Também anota a resposta de cada endereço (tem de ser 200; as "/404/<idioma>" são pedidas por um endereço que não existe).
async function copiarDoAr(guardado) {
    const enderecos = [...new Set([...await sitemapsNoAr(), ...Object.keys(guardado.paginas)])];
    const paginas = {}; const textos = {}; const respostas = []; let feitas = 0;
    const pedir = async (url) => {
        const real = url.startsWith('/404/') ? `/${url.slice(5)}/conferencia-de-endereco-que-nao-existe` : url;
        for (let vez = 1; ; vez++) {
            try {
                const r = await fetch(SITE + real, { redirect: 'manual', headers: { 'user-agent': 'conferencia-do-site' } });
                const html = await r.text();
                if ((r.status === 429 || r.status >= 500) && vez < 5) throw new Error(`resposta ${r.status}`);
                if (r.status !== (real === url ? 200 : 404)) respostas.push(`${decodeURI(url)}: resposta ${r.status} ${r.headers.get('location') ?? ''}`);
                if (html.includes('<div id="root"')) { paginas[url] = retratoDaPagina(html); textos[url] = frasesDaPagina(html); }
                else respostas.push(`${decodeURI(url)}: página em branco ou sem o site (${html.length} letras)`);
                return;
            } catch (erro) {
                if (vez >= 5) { respostas.push(`${decodeURI(url)}: ${erro.message}`); return; }
                await new Promise((ok) => setTimeout(ok, 3000 * vez));
            }
        }
    };
    const fila = enderecos.slice();
    await Promise.all(Array.from({ length: 6 }, async () => {
        for (let url = fila.shift(); url; url = fila.shift()) {
            await pedir(url);
            if (++feitas % 500 === 0) console.log(`${feitas} de ${enderecos.length}`);
        }
    }));
    const ler = async (nome) => (await fetch(`${SITE}/${nome}`, { headers: { 'user-agent': 'conferencia-do-site' } })).text();
    return {
        respostas, textos, paginas, htaccess: guardado.htaccess, sitemap: await sitemapsNoAr(), robots: await ler('robots.txt'),
        llms: [...(await ler('llms.txt')).matchAll(/\]\((https:[^)]+)\)/g)].map((m) => m[1]),
    };
}

async function principal([acao, ...resto]) {
    const mostrar = (lista, n = 60) => lista.slice(0, n).forEach((p) => console.error(`  ${p}`));
    if (acao === 'gravar') {
        const dist = path.resolve(resto[0] ?? path.join(RAIZ, 'dist'));
        const arquivo = resto[1] ?? RETRATO;
        const r = tirarRetrato(dist);
        guardarRetrato(arquivo, r);
        console.log(`Retrato gravado: ${Object.keys(r.paginas).length} páginas, ${r.sitemap.length} no sitemap, ${Object.values(r.htaccess).flat().length} regras. ${arquivo}`);
        return 0;
    }
    if (acao === 'comparar') {
        const dist = path.resolve(resto[0] ?? path.join(RAIZ, 'dist'));
        const aceitos = JSON.parse(fs.readFileSync(path.join(AQUI, 'retrato', 'aceitos.json'), 'utf8'));
        const { problemas, novas } = compararRetratos(lerRetrato(resto[1] ?? RETRATO), tirarRetrato(dist), { aceitos: aceitos.mudancas });
        if (novas.length) console.log(`Páginas novas: ${novas.length} (${novas.slice(0, 5).map(decodeURI).join(', ')}${novas.length > 5 ? '...' : ''})`);
        mostrar(problemas);
        console.log(problemas.length ? `Retrato: ${problemas.length} diferença(s).` : 'Retrato: nenhum endereço, título, descrição, idioma, dado estruturado, link ou redirecionamento perdido.');
        return problemas.length ? 1 : 0;
    }
    if (acao === 'no-ar') {
        const r = lerRetrato(resto[0] ?? RETRATO);
        const ar = await sitemapsNoAr();
        const a = new Set(r.sitemap); const b = new Set(ar);
        const faltam = ar.filter((u) => !a.has(u)); const sobram = r.sitemap.filter((u) => !b.has(u));
        mostrar([...faltam.map((u) => `no ar e fora do retrato: ${decodeURI(u)}`), ...sobram.map((u) => `no retrato e fora do ar: ${decodeURI(u)}`)]);
        console.log(`No ar: ${ar.length} endereços; no retrato: ${r.sitemap.length}; diferenças: ${faltam.length + sobram.length}.`);
        return faltam.length + sobram.length ? 1 : 0;
    }
    if (acao === 'copiar-ar' && resto[0]) {
        const r = await copiarDoAr(lerRetrato(RETRATO));
        guardarRetrato(resto[0], r);
        mostrar(r.respostas);
        console.log(`Site no ar copiado: ${Object.keys(r.paginas).length} páginas, ${r.sitemap.length} no sitemap, ${r.respostas.length} resposta(s) fora do esperado. ${resto[0]}`);
        return r.respostas.length ? 1 : 0;
    }
    if (acao === 'textos' && resto[1]) {
        const dist = path.resolve(resto[0]);
        const { textos } = lerRetrato(resto[1]);
        const novas = new Map(paginasDe(dist).map((f) => [enderecoDoArquivo(f).slice(SITE.length), f]));
        const juntar = (s) => s.replace(/[\s"“”«»„]/g, '').toLowerCase();
        const sumiu = new Map(); let sem = 0;
        for (const [url, frases] of Object.entries(textos)) {
            if (!novas.has(url)) { sem++; continue; }
            const tem = juntar(frasesDaPagina(fs.readFileSync(path.join(dist, novas.get(url)), 'utf8')).join('\n'));
            for (const f of frases) if (!tem.includes(juntar(f))) sumiu.set(f, [...(sumiu.get(f) ?? []), url]);
        }
        for (const [f, urls] of [...sumiu].sort((x, y) => y[1].length - x[1].length)) console.log(`${urls.length}\t${decodeURI(urls[0])}\t${f}`);
        console.log(`Textos: ${sumiu.size} trecho(s) do site no ar fora do lugar de antes; ${sem} página(s) sem par.`);
        return 0;
    }
    console.error('Uso: retrato.mjs gravar|comparar|no-ar|copiar-ar|textos (ver o começo do arquivo)');
    return 2;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await principal(process.argv.slice(2));
