// Conferência das páginas prontas, do sitemap.xml, do robots.txt e do llms.txt gravados em dist/. Roda no fim
// do "npm run build" (o build para se algo estiver errado) e nos testes (ferramentas/paginas/paginas.test.mjs).
//   node ferramentas/paginas/conferir.mjs       confere o dist/ atual

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { CAMPANHAS, IDIOMAS, caminhoAjuda, caminhoCampanha, caminhoInicio } from '../../src/i18n/idiomas.js';
import { SITE, arquivoDoNaoEncontrado } from '../../src/seo/paginas.js';
import { lerHtaccessDoIdioma } from './servidor.mjs';
import { ROBOS, SITEMAP_DE_IDIOMA } from '../../src/seo/sitemap.js';

export const decodificar = (texto) => texto
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function atributo(etiqueta, nome) {
    const m = new RegExp(`\\s${nome}="([^"]*)"`).exec(etiqueta);
    return m ? decodificar(m[1]) : null;
}

// Texto visível do #root (sem etiquetas, scripts e estilos).
function textoVisivel(html) {
    const raiz = html.indexOf('<div id="root" data-pronta>');
    if (raiz < 0) return '';
    const fim = html.indexOf('<script type="application/json" id="dados-iniciais"', raiz);
    return decodificar(html.slice(raiz, fim > 0 ? fim : undefined)
        .replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ')
        .replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

// Lê o que importa da página pronta.
export function lerPagina(html) {
    const cabeca = html.slice(0, html.indexOf('</head>'));
    const links = [...cabeca.matchAll(/<link [^>]*>/g)].map((m) => m[0]);
    const canonicais = links.filter((l) => atributo(l, 'rel') === 'canonical').map((l) => atributo(l, 'href'));
    const alternativos = links.filter((l) => atributo(l, 'rel') === 'alternate').map((l) => ({ hreflang: atributo(l, 'hreflang'), href: atributo(l, 'href') }));
    const jsonld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    return {
        lang: /<html lang="([^"]+)"/.exec(html)?.[1] ?? null,
        titulo: decodificar(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? ''),
        descricao: decodificar(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? ''),
        canonicais,
        alternativos,
        noindex: /<meta name="robots" content="noindex/.test(cabeca),
        jsonld,
        h1: /<h1[\s>]/.test(html.slice(html.indexOf('<div id="root"'))),
        texto: textoVisivel(html),
        links: linksInternos(html),
        pdfs: linksDePdf(html),
    };
}

// Links do corpo da página para os PDFs do próprio site (os modelos grátis, /modelos-pdf/...), como caminho do arquivo.
function linksDePdf(html) {
    const raiz = html.indexOf('<div id="root"');
    if (raiz < 0) return [];
    const vistos = new Set();
    for (const m of html.slice(raiz).matchAll(/<a\s[^>]*?href="(\/[^"]*\.pdf)"/g)) {
        try {
            vistos.add(decodeURIComponent(decodificar(m[1])).normalize('NFC'));
        } catch {
            vistos.add(decodificar(m[1]));
        }
    }
    return [...vistos];
}

// Links do corpo da página (<a href>) para páginas do próprio site (/pt-br/..., /en-us/help/...), como endereço
// absoluto no formato do canonical (sem #seção e sem ?consulta; letras de outras escritas com %XX).
const LINK_DE_PAGINA = /^\/[a-z]{2}-[a-z]{2}(?:\/|$)/;

export function enderecoDoLink(href) {
    const caminho = href.split('#')[0].split('?')[0];
    if (!LINK_DE_PAGINA.test(caminho)) return null;
    const partes = caminho.split('/').map((parte) => {
        try {
            return encodeURIComponent(decodeURIComponent(parte).normalize('NFC'));
        } catch {
            return parte;
        }
    });
    return `${SITE}${partes.join('/')}`;
}

function linksInternos(html) {
    const raiz = html.indexOf('<div id="root"');
    if (raiz < 0) return [];
    const vistos = new Set();
    for (const m of html.slice(raiz).matchAll(/<a\s[^>]*?href="([^"]*)"/g)) {
        const url = enderecoDoLink(decodificar(m[1]));
        if (url) vistos.add(url);
    }
    return [...vistos];
}

// Problemas de uma página pronta servida no endereço url (absoluto). Lista vazia = tudo certo.
export function conferirPagina(html, url) {
    const p = lerPagina(html);
    const problemas = [];
    if (!p.lang || !IDIOMAS.some((i) => i.codigo === p.lang)) problemas.push(`<html lang> inválido (${p.lang})`);
    if (!p.titulo || p.titulo === 'ObraFácil') problemas.push('sem título próprio');
    if (!p.descricao) problemas.push('sem descrição');
    if (p.canonicais.length !== 1) problemas.push(`${p.canonicais.length} canonical`);
    else if (p.canonicais[0] !== url) problemas.push(`canonical ${p.canonicais[0]} diferente do endereço ${url}`);
    if (!p.alternativos.some((a) => a.hreflang === 'x-default')) problemas.push('sem hreflang x-default');
    if (!p.alternativos.some((a) => a.hreflang === p.lang && a.href === url)) problemas.push('hreflang não inclui a própria página');
    for (const a of p.alternativos) if (!a.href?.startsWith(`${SITE}/`)) problemas.push(`hreflang não absoluto: ${a.href}`);
    if (!p.jsonld.length) problemas.push('sem dados estruturados');
    for (const bloco of p.jsonld) {
        try {
            const dados = JSON.parse(bloco);
            if (dados['@context'] !== 'https://schema.org' || !Array.isArray(dados['@graph'])) problemas.push('JSON-LD sem @context/@graph');
        } catch (e) {
            problemas.push(`JSON-LD inválido (${e.message})`);
        }
    }
    if (!p.h1) problemas.push('sem <h1>');
    if (p.texto.length < 200) problemas.push(`pouco texto visível (${p.texto.length} letras)`);
    return problemas;
}

// Lê o sitemap: [{ loc, lastmod, alternativos: [{ hreflang, href }] }]
export function lerSitemap(xml) {
    return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
        loc: decodificar(/<loc>([^<]+)<\/loc>/.exec(m[1])?.[1] ?? ''),
        lastmod: /<lastmod>([^<]+)<\/lastmod>/.exec(m[1])?.[1] ?? null,
        alternativos: [...m[1].matchAll(/<xhtml:link [^>]*>/g)].map((l) => ({ hreflang: atributo(l[0], 'hreflang'), href: atributo(l[0], 'href') })),
    }));
}

// Formato de um arquivo de sitemap (<urlset>).
export function conferirFormatoDoSitemap(xml) {
    const problemas = [];
    if (!xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) problemas.push('sitemap sem a declaração XML');
    if (!/<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9" xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml">/.test(xml)) problemas.push('sitemap sem os namespaces');
    const abertas = (xml.match(/<url>/g) ?? []).length;
    const fechadas = (xml.match(/<\/url>/g) ?? []).length;
    if (abertas !== fechadas) problemas.push('sitemap com <url> sem fechar');
    if (/&(?!amp;|lt;|gt;|quot;|apos;)/.test(xml)) problemas.push('sitemap com & sem escape');
    return problemas;
}

// Endereços de um ou mais sitemaps juntos: repetição, endereço absoluto, data, x-default e hreflang recíproco.
export function conferirSitemap(xml) {
    return conferirEntradas(lerSitemap(xml), conferirFormatoDoSitemap(xml));
}

export function conferirEntradas(entradas, problemas = []) {
    const porLoc = new Map();
    for (const e of entradas) {
        if (porLoc.has(e.loc)) problemas.push(`endereço repetido: ${e.loc}`);
        porLoc.set(e.loc, e);
        if (!e.loc.startsWith(`${SITE}/`)) problemas.push(`endereço não absoluto: ${e.loc}`);
        if (e.lastmod && Number.isNaN(Date.parse(e.lastmod))) problemas.push(`lastmod inválido em ${e.loc}`);
        if (!e.alternativos.some((a) => a.href === e.loc)) problemas.push(`${e.loc}: hreflang não inclui a própria página`);
        if (!e.alternativos.some((a) => a.hreflang === 'x-default')) problemas.push(`${e.loc}: sem x-default`);
    }
    // hreflang recíproco: se A aponta B, B aponta A (o Google ignora o par que não é recíproco).
    for (const e of entradas) {
        for (const a of e.alternativos) {
            if (a.hreflang === 'x-default') continue;
            const outra = porLoc.get(a.href);
            if (!outra) problemas.push(`${e.loc}: hreflang ${a.hreflang} aponta ${a.href}, que não está no sitemap`);
            else if (!outra.alternativos.some((b) => b.href === e.loc)) problemas.push(`${a.href} não aponta de volta para ${e.loc}`);
        }
    }
    return { problemas, entradas };
}

// Índice de sitemaps (sitemap.xml): [{ loc, lastmod }] e os problemas do próprio índice.
export function conferirIndiceDeSitemaps(xml) {
    const problemas = [];
    if (!xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) problemas.push('sitemap.xml sem a declaração XML');
    if (!/<sitemapindex xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(xml)) problemas.push('sitemap.xml não é um índice de sitemaps');
    if (/<urlset/.test(xml)) problemas.push('sitemap.xml com <urlset> (os endereços ficam nos sitemaps de cada idioma)');
    const sitemaps = [...xml.matchAll(/<sitemap>([\s\S]*?)<\/sitemap>/g)].map((m) => ({
        loc: decodificar(/<loc>([^<]+)<\/loc>/.exec(m[1])?.[1] ?? ''),
        lastmod: /<lastmod>([^<]+)<\/lastmod>/.exec(m[1])?.[1] ?? null,
    }));
    if (!sitemaps.length) problemas.push('sitemap.xml sem nenhum sitemap');
    const vistos = new Set();
    for (const s of sitemaps) {
        if (vistos.has(s.loc)) problemas.push(`sitemap.xml: ${s.loc} repetido`);
        vistos.add(s.loc);
        const nome = s.loc.startsWith(`${SITE}/`) ? s.loc.slice(SITE.length + 1) : null;
        if (!nome || !SITEMAP_DE_IDIOMA.test(nome)) problemas.push(`sitemap.xml: ${s.loc} não é um sitemap de idioma do site`);
        if (s.lastmod && Number.isNaN(Date.parse(s.lastmod))) problemas.push(`sitemap.xml: lastmod inválido em ${s.loc}`);
    }
    return { problemas, sitemaps };
}

// Os sitemaps de dist/ (índice e um por idioma) como se fossem um só: os problemas de cada arquivo e as entradas
// juntas (o hreflang recíproco é conferido entre todos os idiomas). Limites do Google por arquivo: 50 MB e 50.000
// endereços.
export function conferirSitemaps(dist) {
    const problemas = [];
    const indice = conferirIndiceDeSitemaps(fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8'));
    problemas.push(...indice.problemas);
    const todas = [];
    const nomesNoIndice = new Set();
    for (const s of indice.sitemaps) {
        const nome = s.loc.slice(SITE.length + 1);
        const idioma = SITEMAP_DE_IDIOMA.exec(nome)?.[1];
        if (!idioma) continue;
        nomesNoIndice.add(nome);
        const arquivo = path.join(dist, nome);
        if (!fs.existsSync(arquivo)) {
            problemas.push(`sitemap.xml aponta ${nome}, que não existe`);
            continue;
        }
        const xml = fs.readFileSync(arquivo, 'utf8');
        if (Buffer.byteLength(xml) > 50 * 1024 * 1024) problemas.push(`${nome}: passa de 50 MB`);
        for (const p of conferirFormatoDoSitemap(xml)) problemas.push(`${nome}: ${p}`);
        const entradas = lerSitemap(xml);
        if (entradas.length > 50000) problemas.push(`${nome}: passa de 50.000 endereços`);
        for (const e of entradas) if (!e.loc.startsWith(`${SITE}/${idioma}/`)) problemas.push(`${nome}: ${e.loc} é de outro idioma`);
        todas.push(...entradas);
    }
    for (const nome of fs.readdirSync(dist)) if (SITEMAP_DE_IDIOMA.test(nome) && !nomesNoIndice.has(nome)) problemas.push(`${nome} fora do sitemap.xml`);
    // Os idiomas juntos: o hreflang de um idioma aponta páginas dos outros.
    const conjunto = conferirEntradas(todas);
    problemas.push(...conjunto.problemas);
    return { problemas, entradas: conjunto.entradas, sitemaps: indice.sitemaps.length };
}

export function conferirRobots(texto) {
    const problemas = [];
    if (!texto.includes(`Sitemap: ${SITE}/sitemap.xml`)) problemas.push('robots.txt sem o sitemap absoluto');
    for (const robo of ROBOS) if (!new RegExp(`User-agent: ${robo}\\nAllow: /\\n`).test(texto)) problemas.push(`robots.txt não libera ${robo}`);
    if (/^Disallow:\s*\/\s*$/m.test(texto)) problemas.push('robots.txt bloqueia o site inteiro');
    return problemas;
}

export function conferirLlms(texto) {
    const problemas = [];
    const linhas = texto.split('\n');
    if (linhas[0] !== '# ObraFácil') problemas.push('llms.txt não começa com "# ObraFácil"');
    if (!linhas.some((l) => l.startsWith('> '))) problemas.push('llms.txt sem o resumo (> ...)');
    if (linhas.filter((l) => l.startsWith('# ')).length !== 1) problemas.push('llms.txt com mais de um título #');
    if (/\{\{|\}\}/.test(texto)) problemas.push('llms.txt com {{...}} sem trocar');
    for (const m of texto.matchAll(/\]\(([^)]+)\)/g)) if (!/^https:\/\//.test(m[1])) problemas.push(`llms.txt com link não absoluto: ${m[1]}`);
    for (const i of IDIOMAS) if (!texto.includes(`${SITE}/${i.codigo.toLowerCase()}/`)) problemas.push(`llms.txt sem a página de ${i.codigo}`);
    return problemas;
}

// Endereço de cada arquivo .html de dist/ (o inverso de arquivoDaPagina). O nome do arquivo tem as letras da
// escrita do idioma (pt-br/ajuda/写真を追加.html); o endereço leva os %XX, como o canonical (absoluto).
export function enderecoDoArquivo(relativo) {
    const partes = relativo.split(path.sep);
    const nome = partes.pop();
    if (nome === 'index.html') return `${SITE}/${partes.map(encodeURIComponent).join('/')}/`;
    return `${SITE}/${[...partes, nome.replace(/\.html$/, '')].map(encodeURIComponent).join('/')}`;
}

function htmls(pasta, base = pasta) {
    const lista = [];
    for (const e of fs.readdirSync(pasta, { withFileTypes: true })) {
        const p = path.join(pasta, e.name);
        if (e.isDirectory()) lista.push(...htmls(p, base));
        else if (e.name.endsWith('.html')) lista.push(path.relative(base, p));
    }
    return lista;
}

// Todo link de uma página pronta para outra página do site leva a uma página pronta. Link para endereço sem
// página (pelo id do artigo, com o nome antigo...) abre o site vazio para o Google: ele lê como cópia ou "soft 404".
// paginas: Map(endereço absoluto → página lida por lerPagina).
export function conferirLinks(paginas) {
    const problemas = [];
    for (const [url, p] of paginas) {
        for (const link of p.links ?? []) {
            if (!paginas.has(link)) problemas.push(`${decodeURI(url)}: link para ${decodeURI(link)}, que não tem página pronta`);
        }
    }
    return problemas;
}

// Arquivo da página de campanha (/black) dentro de dist/: uma pasta com index.html, que o servidor entrega em /black/
// sem regra nenhuma; /black leva a /black/ (301 do próprio servidor, conferido em hospedagem/verificar.mjs).
export function arquivoDaCampanha(nome) {
    return `${nome}/index.html`;
}

// Página de campanha: as mesmas regras das outras páginas prontas, no idioma da campanha, e sempre com noindex (fora
// do Google e do sitemap: a oferta muda).
export function conferirCampanha(html, nome) {
    const url = `${SITE}${caminhoCampanha(nome)}`;
    const problemas = conferirPagina(html, url);
    const p = lerPagina(html);
    if (p.lang !== CAMPANHAS[nome]) problemas.push(`<html lang> ${p.lang}, mas a campanha é só de ${CAMPANHAS[nome]}`);
    if (!p.noindex) problemas.push('sem noindex (página de campanha não vai para o Google)');
    return problemas;
}

// Página "não encontrada" (404) de um idioma: no idioma certo, com noindex, sem canonical nem hreflang (não é uma
// página do site), com título, texto e os links para o início e a Central do idioma, e os dados que dizem ao site
// que é ela (src/naoEncontrado.js).
export function conferirNaoEncontrado(html, codigo) {
    const p = lerPagina(html);
    const problemas = [];
    if (p.lang !== codigo) problemas.push(`<html lang> ${p.lang}, esperado ${codigo}`);
    if (!p.noindex) problemas.push('sem noindex');
    if (p.canonicais.length) problemas.push('com canonical (a página "não encontrada" não tem endereço próprio)');
    if (p.alternativos.length) problemas.push('com hreflang');
    if (!p.titulo || p.titulo === 'ObraFácil') problemas.push('sem título próprio');
    if (!p.descricao) problemas.push('sem descrição');
    if (!p.h1) problemas.push('sem <h1>');
    if (!html.includes('<div id="root" data-pronta>')) problemas.push('sem o conteúdo pronto');
    if (!html.includes(`"naoEncontrado":{"codigo":"${codigo}"}`)) problemas.push('sem os dados da página "não encontrada"');
    for (const caminho of [caminhoInicio(codigo), caminhoAjuda(codigo)]) {
        if (!p.links.includes(enderecoDoLink(caminho))) problemas.push(`sem o link para ${caminho}`);
    }
    return { problemas, pagina: p };
}

// .htaccess de uma pasta de idioma (ferramentas/paginas/servidor.mjs): 404 com a página do idioma, 301 só para página
// pronta, nenhuma regra num endereço que é página. paginas: Map(endereço absoluto → página lida).
export function conferirHtaccessDoIdioma(texto, codigo, paginas, existe) {
    const problemas = [];
    const h = lerHtaccessDoIdioma(texto);
    const absolutoDe = (caminho) => enderecoDoLink(caminho);
    if (h.erro404 !== `/${arquivoDoNaoEncontrado(codigo)}`) problemas.push(`ErrorDocument 404 ${h.erro404 ?? 'ausente'}`);
    else if (!existe(arquivoDoNaoEncontrado(codigo))) problemas.push(`${arquivoDoNaoEncontrado(codigo)} não existe`);
    for (const linha of h.desconhecidas) problemas.push(`linha inesperada: ${linha}`);
    const prefixo = `/${codigo.toLowerCase()}/`;
    for (const [antigo, novo] of h.redirecionar) {
        if (!antigo.startsWith(prefixo)) problemas.push(`301 de ${antigo}, fora da pasta do idioma`);
        if (paginas.has(absolutoDe(antigo))) problemas.push(`301 de ${antigo}, que é uma página pronta`);
        if (!paginas.has(absolutoDe(novo))) problemas.push(`301 de ${antigo} para ${novo}, que não tem página pronta`);
    }
    for (const antigo of h.removidos) {
        if (!antigo.startsWith(prefixo)) problemas.push(`410 de ${antigo}, fora da pasta do idioma`);
        if (paginas.has(absolutoDe(antigo))) problemas.push(`410 de ${antigo}, que é uma página pronta`);
    }
    return problemas;
}

// Tudo o que o build gravou. Devolve a lista de problemas (vazia = tudo certo) e quantas páginas conferiu.
export function conferirDist(dist) {
    const problemas = [];
    const paginas = new Map();
    for (const idioma of IDIOMAS) {
        const pasta = path.join(dist, idioma.codigo.toLowerCase());
        if (!fs.existsSync(pasta)) {
            problemas.push(`sem as páginas de ${idioma.codigo}`);
            continue;
        }
        for (const relativo of htmls(pasta, dist)) {
            const url = enderecoDoArquivo(relativo);
            const html = fs.readFileSync(path.join(dist, relativo), 'utf8');
            for (const p of conferirPagina(html, url)) problemas.push(`${relativo}: ${p}`);
            paginas.set(url, lerPagina(html));
        }
    }
    for (const nome of Object.keys(CAMPANHAS)) {
        const relativo = arquivoDaCampanha(nome);
        const arquivo = path.join(dist, ...relativo.split('/'));
        if (!fs.existsSync(arquivo)) {
            problemas.push(`sem a página da campanha ${nome} (${relativo})`);
            continue;
        }
        const html = fs.readFileSync(arquivo, 'utf8');
        for (const p of conferirCampanha(html, nome)) problemas.push(`${relativo}: ${p}`);
        paginas.set(`${SITE}${caminhoCampanha(nome)}`, lerPagina(html));
    }
    // Página "não encontrada" e .htaccess de cada idioma (o servidor responde 404 com ela).
    for (const idioma of IDIOMAS) {
        const relativo = arquivoDoNaoEncontrado(idioma.codigo);
        const arquivo = path.join(dist, ...relativo.split('/'));
        if (!fs.existsSync(arquivo)) {
            problemas.push(`sem a página "não encontrada" de ${idioma.codigo} (${relativo})`);
        } else {
            const { problemas: daPagina, pagina } = conferirNaoEncontrado(fs.readFileSync(arquivo, 'utf8'), idioma.codigo);
            for (const p of daPagina) problemas.push(`${relativo}: ${p}`);
            for (const link of pagina.links) if (!paginas.has(link)) problemas.push(`${relativo}: link para ${decodeURI(link)}, que não tem página pronta`);
        }
        const htaccess = path.join(dist, idioma.codigo.toLowerCase(), '.htaccess');
        if (!fs.existsSync(htaccess)) {
            problemas.push(`sem o .htaccess da pasta de ${idioma.codigo}`);
            continue;
        }
        const existe = (rel) => fs.existsSync(path.join(dist, ...rel.split('/')));
        for (const p of conferirHtaccessDoIdioma(fs.readFileSync(htaccess, 'utf8'), idioma.codigo, paginas, existe)) {
            problemas.push(`${idioma.codigo.toLowerCase()}/.htaccess: ${p}`);
        }
    }
    const { problemas: doSitemap, entradas } = conferirSitemaps(dist);
    problemas.push(...doSitemap);
    for (const e of entradas) {
        const pagina = paginas.get(e.loc);
        if (!pagina) problemas.push(`sitemap: ${e.loc} não tem página pronta`);
        else if (pagina.noindex) problemas.push(`sitemap: ${e.loc} tem noindex`);
        else if (JSON.stringify(pagina.alternativos) !== JSON.stringify(e.alternativos)) problemas.push(`sitemap: hreflang de ${e.loc} diferente do da página`);
    }
    problemas.push(...conferirLinks(paginas));
    // Todo PDF apontado por uma página existe no dist e é um PDF.
    const pdfsVistos = new Set();
    for (const [url, p] of paginas) {
        for (const pdf of p.pdfs ?? []) {
            if (pdfsVistos.has(pdf)) continue;
            pdfsVistos.add(pdf);
            const arquivo = path.join(dist, ...pdf.split('/').filter(Boolean));
            if (!fs.existsSync(arquivo)) problemas.push(`${decodeURI(url)}: link para ${pdf}, que não existe`);
            else if (fs.readFileSync(arquivo).subarray(0, 5).toString('latin1') !== '%PDF-') problemas.push(`${pdf} não é um PDF`);
        }
    }
    const noSitemap = new Set(entradas.map((e) => e.loc));
    for (const [url, p] of paginas) if (!p.noindex && !noSitemap.has(url)) problemas.push(`${url} pode ir para o Google mas não está no sitemap`);
    problemas.push(...conferirRobots(fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8')));
    problemas.push(...conferirLlms(fs.readFileSync(path.join(dist, 'llms.txt'), 'utf8')));
    return { problemas, paginas: paginas.size, noSitemap: entradas.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist');
    const { problemas, paginas, noSitemap } = conferirDist(dist);
    for (const p of problemas.slice(0, 50)) console.error(`  ${p}`);
    if (problemas.length) {
        console.error(`Páginas prontas: ${problemas.length} problema(s).`);
        process.exit(1);
    }
    console.log(`Páginas prontas conferidas: ${paginas} página(s), ${noSitemap} no sitemap, robots.txt e llms.txt em ordem.`);
}
