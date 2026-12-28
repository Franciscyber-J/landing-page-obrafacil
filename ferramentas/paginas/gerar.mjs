#!/usr/bin/env node
// Páginas prontas do site (roda sozinho no fim do "npm run build", depois do vite build e do build SSR).
//
// Para cada idioma, grava em dist/ uma página de verdade, com o texto já dentro do HTML, título, descrição,
// canonical, hreflang, Open Graph e dados estruturados: página inicial, Central de Ajuda (início, assuntos e
// artigos), Termos, Política, Suporte, Perfil, volta do pagamento e os modelos grátis (a lista e cada modelo, com o PDF
// de cada um em modelos-pdf/, ferramentas/modelos/pdf.mjs). Robôs (Google, buscadores com IA) e
// navegadores sem JavaScript leem tudo; o site, ao abrir, "hidrata" a página (liga os botões) sem redesenhar.
// Grava também sitemap.xml, robots.txt, llms.txt, o índice da Central de cada idioma em dados/ajuda/, a página
// "não encontrada" de cada idioma (404/<idioma>.html) e o .htaccess de cada pasta de idioma (404 e endereços antigos
// da Central, ferramentas/paginas/servidor.mjs).
//
// O conteúdo da Central e dos Termos vem do Firestore (leitura pública, sem chave).
//
// Sem ler a Central ou os Termos, o build para com erro (nada é gravado). Testes no computador (nunca para publicar):
//   node ferramentas/paginas/gerar.mjs --ajuda-local <saída do publicador> --legal-local <gestao_obras/legal>
//     [--atendimento-local <arquivo.json com whatsapp e paises>]
//   node ferramentas/paginas/gerar.mjs --sem-firestore   (sem internet: só as páginas que não dependem do Firestore)

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CAMPANHAS, COMPRAS, DOCUMENTOS_LEGAIS, IDIOMAS, caminhoIa, caminhoTrazer, palavraDeEnderecoValida } from '../../src/i18n/idiomas.js';
import { idiomaDoConteudo } from '../../src/ajuda/idiomas.js';
import { arrumarAssunto } from '../../src/ajuda/assunto.js';
import { slugDoModulo } from '../../src/ajuda/enderecos.js';
import { conferirEnderecosAntigos } from '../../src/ajuda/antigos.js';
import { enderecosDosArtigosDoSite } from '../../src/ajuda/artigosDoSite.js';
import { lerTexto, tituloDoTexto } from '../../src/legal/markdown.js';
import {
    absoluto, arquivoDaPagina, arquivoDoNaoEncontrado, caminhoDoDesenhoNaoEncontrado, indexavel,
} from '../../src/seo/paginas.js';
import { cabecaDaPagina, cabecaDoNaoEncontrado, montarPagina } from '../../src/seo/cabeca.js';
import { arquivoDoSitemap, gerarIndiceDeSitemaps, gerarRobots, gerarSitemap } from '../../src/seo/sitemap.js';
import { gerarLlms } from '../../src/seo/llms.js';
import { caminhoDoModelo, modelosDoIdioma, problemasDoIdioma } from '../../src/modelos/modelos.js';
import { gerarPdfs } from '../modelos/pdf.mjs';
import { conferirFontes, lerAjuda, lerAtendimento, lerLegal } from './fontes.mjs';
import { arquivoDaCampanha, conferirDist } from './conferir.mjs';
import { ORIGEM } from './origem.mjs';
import { htaccessDoIdioma, regrasDaCentral } from './servidor.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIST = path.join(RAIZ, 'dist');
const SSR = path.join(RAIZ, 'dist-ssr', 'entrada.js');
const DADOS_DOS_MODELOS = path.join(RAIZ, 'src', 'modelos', 'dados');

// Modelos grátis de cada idioma (copiados do app por "npm run modelos -- copiar"), conferidos.
function lerModelos() {
    const porIdioma = {};
    const problemas = [];
    for (const { codigo } of IDIOMAS) {
        const arquivo = path.join(DADOS_DOS_MODELOS, `${codigo}.json`);
        if (!fs.existsSync(arquivo)) {
            problemas.push(`${codigo}: src/modelos/dados/${codigo}.json não existe (npm run modelos -- copiar)`);
            continue;
        }
        const dados = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
        problemas.push(...problemasDoIdioma(dados, codigo, palavraDeEnderecoValida));
        porIdioma[codigo] = dados;
    }
    const origem = JSON.parse(fs.readFileSync(path.join(DADOS_DOS_MODELOS, 'origem.json'), 'utf8'));
    // O endereço de cada modelo em cada idioma (hreflang e troca de idioma na página).
    const slugs = {};
    for (const [codigo, dados] of Object.entries(porIdioma)) {
        for (const m of modelosDoIdioma(dados, codigo)) (slugs[m.id] ??= {})[codigo] = m.slug;
    }
    return { porIdioma, slugs, data: origem.data ?? null, problemas };
}

function opcao(nome) {
    const i = process.argv.indexOf(nome);
    return i >= 0 ? path.resolve(process.argv[i + 1]) : null;
}

// Data da última mudança no código do site (página inicial e Suporte no sitemap). Sem git: sem data.
function dataDoCodigo() {
    try {
        return execFileSync('git', ['log', '-1', '--format=%cI', '--', 'src', 'public', 'index.html'], { cwd: RAIZ, encoding: 'utf8' }).trim() || null;
    } catch {
        return null;
    }
}

function commitAtual() {
    try {
        return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: RAIZ, encoding: 'utf8' }).trim() || null;
    } catch {
        return null;
    }
}

// Artigo como a página precisa dele: o conteúdo inteiro no idioma da página e só o endereço (slug) nos outros.
function artigoResumido(doc, idiomaConteudo) {
    const conteudo = {};
    for (const [idioma, c] of Object.entries(doc.conteudo ?? {})) conteudo[idioma] = idioma === idiomaConteudo ? c : { slug: c.slug };
    return {
        id: doc.id, modulo: doc.modulo, publico: doc.publico ?? [], pre_requisitos: doc.pre_requisitos ?? [],
        relacionados: doc.relacionados ?? [], hash: doc.hash, conteudo,
    };
}

function slugsDoArtigo(doc) {
    return Object.fromEntries(Object.entries(doc.conteudo ?? {}).filter(([, c]) => c?.slug).map(([idioma, c]) => [idioma, c.slug]));
}

function existentesPorCaminho(paginas) {
    return new Set(paginas.map((p) => p.cabeca.caminho));
}

function maisRecente(datas) {
    const ms = datas.map((d) => Date.parse(d ?? '')).filter(Number.isFinite);
    return ms.length ? new Date(Math.max(...ms)).toISOString() : null;
}

async function principal() {
    const modeloArquivo = path.join(DIST, 'index.html');
    if (!fs.existsSync(modeloArquivo)) throw new Error('dist/index.html não existe: rode o vite build antes.');
    if (!fs.existsSync(SSR)) throw new Error('dist-ssr/entrada.js não existe: rode o build SSR antes (npm run build faz os dois).');
    fs.rmSync(ORIGEM, { force: true });
    const modelo = fs.readFileSync(modeloArquivo, 'utf8');
    const { renderizar, tradutor } = await import(pathToFileURL(SSR).href);

    const ajudaLocal = opcao('--ajuda-local');
    const legalLocal = opcao('--legal-local');
    if (ajudaLocal || legalLocal || opcao('--atendimento-local')) console.warn('\nATENÇÃO: conteúdo de pastas locais (teste). Este dist NÃO é para publicar.\n');

    // Sem a Central ou sem os Termos o build para: publicar assim tiraria os artigos do sitemap e deixaria páginas
    // velhas no servidor. Só com --sem-firestore (teste sem internet) ele segue, avisando.
    const semFirestore = process.argv.includes('--sem-firestore');
    let ajuda = null;
    let erroAjuda = null;
    try {
        ajuda = await lerAjuda({ local: ajudaLocal });
    } catch (erro) {
        erroAjuda = erro;
    }
    let legal = {};
    let erroLegal = null;
    try {
        legal = await lerLegal({ local: legalLocal });
    } catch (erro) {
        erroLegal = erro;
    }
    const { erros, avisos } = conferirFontes({ ajuda, erroAjuda, legal, erroLegal, semFirestore });
    for (const aviso of avisos) console.warn(`AVISO: ${aviso}`);
    if (erros.length) {
        for (const erro of erros) console.error(`ERRO: ${erro}`);
        throw new Error('o conteúdo do Firestore não foi lido ou está incompleto (lista acima); nada foi gravado');
    }

    // O número do WhatsApp e os grupos de países, em todas as páginas. Sem eles o site funciona (o navegador lê).
    const atendimentoLocal = opcao('--atendimento-local');
    let atendimento = null;
    if (atendimentoLocal || !(ajudaLocal || legalLocal || semFirestore)) {
        try {
            atendimento = await lerAtendimento({ local: atendimentoLocal });
        } catch (erro) {
            console.warn(`AVISO: número do WhatsApp não lido (${erro.message}).`);
        }
    }
    if (atendimento) console.log('Atendimento: número do WhatsApp e grupos de países gravados nas páginas.');
    else console.warn('AVISO: páginas sem o número do WhatsApp gravado: o navegador de cada visitante vai ler o Firestore, antes do aceite dos cookies.');
    const comAtendimento = (dados) => (atendimento ? { ...dados, atendimento } : dados);

    const modelos = lerModelos();
    if (modelos.problemas.length) {
        for (const problema of modelos.problemas) console.error(`ERRO: ${problema}`);
        throw new Error('modelos grátis com problema (lista acima; nada foi gravado)');
    }

    // ---------- Lista das páginas ----------
    const dataCodigo = dataDoCodigo();
    const dataModelos = maisRecente([dataCodigo, modelos.data]);
    const paginas = [];
    const pdfs = [];
    const indicesGravados = {};
    const artigosDoSiteFaltando = [];
    for (const { codigo } of IDIOMAS) {
        const idiomaConteudo = idiomaDoConteudo(codigo);
        const indice = ajuda?.indices[idiomaConteudo];
        // Suporte, Perfil, volta do pagamento e IA apontam artigos da Central: cada página recebe o endereço deles no
        // idioma dela (src/ajuda/artigosDoSite.js), para o link já sair no HTML com o endereço final.
        let daConta = null;
        if (indice) {
            const { enderecos, faltando } = enderecosDosArtigosDoSite(indice, idiomaConteudo);
            for (const id of faltando) artigosDoSiteFaltando.push(`artigo ${id} (usado pelas páginas Suporte, Perfil, volta do pagamento ou IA) não está publicado em ${idiomaConteudo}`);
            daConta = { ajuda: { enderecos } };
        }
        paginas.push({ pagina: { tipo: 'inicio', codigo }, lastmod: dataCodigo });
        paginas.push({ pagina: { tipo: 'suporte', codigo }, dados: daConta, lastmod: dataCodigo });
        paginas.push({ pagina: { tipo: 'perfil', codigo }, dados: daConta });
        // IA conectada: só nos idiomas que têm a palavra do endereço (rotas.ia), com os artigos dela na Central.
        if (caminhoIa(codigo)) paginas.push({ pagina: { tipo: 'ia', codigo }, dados: daConta, lastmod: dataCodigo });
        // Trazer a obra de um arquivo: só nos idiomas com rotas.trazer.
        if (caminhoTrazer(codigo)) paginas.push({ pagina: { tipo: 'trazer', codigo }, dados: daConta, lastmod: dataCodigo });
        for (const compra of [null, ...COMPRAS]) paginas.push({ pagina: { tipo: 'pagamento', codigo, compra }, dados: daConta });

        // Modelos grátis: a lista e cada modelo. A página pronta leva só o idioma (o site baixa os dados dele antes de
        // hidratar, src/main.jsx) e, no modelo, o endereço dele nos outros idiomas; o desenho do build recebe os dados.
        const dadosModelos = modelos.porIdioma[codigo];
        const t = tradutor(codigo);
        const lista = modelosDoIdioma(dadosModelos, codigo);
        const nomeDe = (m) => (m.tipo === 'diario' ? t('modelos.diario.nome') : m.nome);
        paginas.push({
            pagina: { tipo: 'modelos', codigo },
            dadosCabeca: { lista: lista.map((m) => ({ nome: nomeDe(m), url: absoluto(caminhoDoModelo(codigo, m)) })) },
            dados: { modelos: { idioma: codigo } },
            dadosRender: { modelos: { idioma: codigo, dados: dadosModelos } },
            lastmod: dataModelos,
        });
        for (const m of lista) {
            const slugs = { id: m.id, porIdioma: modelos.slugs[m.id] };
            paginas.push({
                pagina: { tipo: 'modelo', codigo, modelo: { id: m.id, slugs: modelos.slugs[m.id] } },
                dadosCabeca: { modelo: m, nome: nomeDe(m) },
                dados: { modelos: { idioma: codigo, slugs } },
                dadosRender: { modelos: { idioma: codigo, dados: dadosModelos, slugs } },
                lastmod: dataModelos,
            });
            pdfs.push({ codigo, dados: dadosModelos, modelo: m, nome: nomeDe(m), t });
        }

        for (const documento of DOCUMENTOS_LEGAIS) {
            const dados = legal[documento]?.[codigo];
            if (!dados) continue;
            const blocos = lerTexto(dados.atual.texto);
            paginas.push({
                pagina: { tipo: 'legal', codigo, documento },
                dadosCabeca: { titulo: tituloDoTexto(blocos), blocos },
                dados: { legal: dados },
                lastmod: dados.atual.vigenteDesde,
            });
        }

        if (!indice) continue;
        const endereco = `/dados/ajuda/${idiomaConteudo}.${String(indice.hash ?? indice.versao).slice(0, 12)}.json`;
        indicesGravados[idiomaConteudo] = { endereco, indice };
        const doIndice = (extra = {}) => ({ ajuda: { indice: endereco, ...extra } });
        const paraRender = (extra = {}) => ({ ajuda: { indice, ...extra } });
        paginas.push({
            pagina: { tipo: 'ajuda', codigo },
            dados: doIndice(), dadosRender: paraRender(),
            lastmod: ajuda.indicesAtualizados[idiomaConteudo],
        });
        for (const modulo of indice.modulos) {
            const doModulo = indice.artigos.filter((a) => a.modulo === modulo.id);
            // O artigo do "Comece por aqui" vai junto: a tela e o número de passos já saem no HTML.
            const docDoDestaque = ajuda.artigos[idiomaConteudo]?.get(arrumarAssunto(modulo, doModulo).destaque?.id);
            const doDestaque = docDoDestaque ? { artigo: artigoResumido(docDoDestaque, idiomaConteudo) } : {};
            paginas.push({
                pagina: { tipo: 'assunto', codigo, modulo },
                dadosCabeca: { modulo },
                dados: doIndice(doDestaque), dadosRender: paraRender(doDestaque),
                lastmod: maisRecente(doModulo.map((a) => ajuda.atualizados[idiomaConteudo]?.get(a.id))),
            });
        }
        for (const entrada of indice.artigos) {
            const doc = ajuda.artigos[idiomaConteudo]?.get(entrada.id);
            if (!doc?.conteudo?.[idiomaConteudo]) {
                console.warn(`  artigo ${entrada.id} (${idiomaConteudo}) está no índice mas não foi publicado; página não gerada.`);
                continue;
            }
            const artigo = artigoResumido(doc, idiomaConteudo);
            const modulo = indice.modulos.find((m) => m.id === entrada.modulo) ?? null;
            paginas.push({
                pagina: { tipo: 'artigo', codigo, artigo: { id: doc.id, slugs: slugsDoArtigo(doc) } },
                dadosCabeca: { entrada, modulo },
                dados: doIndice({ artigo }), dadosRender: paraRender({ artigo }),
                lastmod: ajuda.atualizados[idiomaConteudo]?.get(doc.id),
            });
        }
    }

    // Páginas de campanha (/black): só no idioma delas, fora do sitemap (noindex). O arquivo é <nome>/index.html:
    // o servidor entrega /black/ sem regra nenhuma (como /pt-br/), e /black leva a ela (301 do servidor).
    for (const [campanha, codigo] of Object.entries(CAMPANHAS)) {
        paginas.push({ pagina: { tipo: 'campanha', codigo, campanha }, arquivo: arquivoDaCampanha(campanha) });
    }

    if (artigosDoSiteFaltando.length) {
        for (const problema of [...new Set(artigosDoSiteFaltando)]) console.error(`ERRO: ${problema}`);
        throw new Error('artigos da Central que o site aponta não estão publicados (lista acima; nada foi gravado)');
    }

    // ---------- Cabeças (e hreflang só para as versões que existem de verdade) ----------
    for (const p of paginas) p.cabeca = cabecaDaPagina({ t: tradutor(p.pagina.codigo), pagina: p.pagina, dados: p.dadosCabeca });
    const existentes = new Set(paginas.map((p) => p.cabeca.url));
    for (const p of paginas) {
        p.cabeca.alternativos = p.cabeca.alternativos.filter((a) => existentes.has(a.href) || (a.hreflang === 'x-default' && p.pagina.tipo === 'inicio'));
        if (!p.cabeca.alternativos.some((a) => a.hreflang === 'x-default')) {
            // Sem a versão internacional: a x-default é a própria página.
            p.cabeca.alternativos.push({ hreflang: 'x-default', href: p.cabeca.url });
        }
    }

    // ---------- Endereços antigos da Central (src/ajuda/antigos.js, regras no .htaccess) ----------
    // A lista tem de bater com o que foi publicado: senão o .htaccess mandaria para um endereço que não existe ou
    // tiraria do ar (410) uma página que existe.
    if (ajuda) {
        const antigos = conferirEnderecosAntigos({ indices: ajuda.indices, caminhos: existentesPorCaminho(paginas), slugDoModulo });
        if (antigos.length) {
            for (const problema of antigos) console.error(`ERRO: ${problema}`);
            throw new Error('endereços antigos da Central fora do que foi publicado (lista acima; nada foi gravado)');
        }
    }

    // ---------- .htaccess de cada pasta de idioma (ferramentas/paginas/servidor.mjs) ----------
    // 404 com a página "não encontrada" do idioma, 301 dos endereços antigos da Central (o id) e 410 do artigo que não
    // existe no idioma. Conferido contra as páginas que vão ser gravadas: nada de 301 para endereço sem página nem
    // de regra que tire uma página do ar.
    const caminhos = existentesPorCaminho(paginas);
    const ids = new Set(Object.values(ajuda?.indices ?? {}).flatMap((indice) => indice.artigos.map((a) => a.id)));
    const htaccessDosIdiomas = [];
    const problemasDoServidor = [];
    for (const { codigo } of IDIOMAS) {
        const regras = regrasDaCentral({ codigo, indice: ajuda?.indices[idiomaDoConteudo(codigo)] ?? null, ids, caminhos });
        problemasDoServidor.push(...regras.problemas);
        htaccessDosIdiomas.push({ codigo, regras, texto: htaccessDoIdioma(codigo, regras) });
    }
    if (problemasDoServidor.length) {
        for (const problema of problemasDoServidor) console.error(`ERRO: ${problema}`);
        throw new Error('endereços antigos da Central que não dá para levar ao lugar certo (lista acima; nada foi gravado)');
    }

    // ---------- Gravação ----------
    const gravados = new Set();
    for (const p of paginas) {
        const arquivo = p.arquivo ?? arquivoDaPagina(p.cabeca.caminho);
        if (gravados.has(arquivo)) throw new Error(`Duas páginas no mesmo arquivo: ${arquivo}`);
        gravados.add(arquivo);
        let html;
        try {
            html = renderizar({ caminho: p.cabeca.caminho, codigo: p.pagina.codigo, dados: comAtendimento(p.dadosRender ?? p.dados ?? null) });
        } catch (erro) {
            throw new Error(`Não foi possível desenhar ${p.cabeca.caminho}: ${erro.message}`, { cause: erro });
        }
        const destino = path.join(DIST, ...arquivo.split('/'));
        fs.mkdirSync(path.dirname(destino), { recursive: true });
        fs.writeFileSync(destino, montarPagina(modelo, { cabeca: p.cabeca, html, dadosIniciais: comAtendimento(p.dados ?? null) }));
    }
    // Página "não encontrada" de cada idioma: desenhada num endereço que não existe (/pt-br/404), com os dados que
    // dizem ao site que é ela (src/naoEncontrado.js), fora das pastas dos idiomas (404/pt-br.html).
    fs.rmSync(path.join(DIST, '404'), { recursive: true, force: true });
    for (const { codigo } of IDIOMAS) {
        const caminho = caminhoDoDesenhoNaoEncontrado(codigo);
        let html;
        try {
            html = renderizar({ caminho, codigo, dados: comAtendimento({ naoEncontrado: { codigo, caminho } }) });
        } catch (erro) {
            throw new Error(`Não foi possível desenhar a página "não encontrada" de ${codigo}: ${erro.message}`, { cause: erro });
        }
        const arquivo = arquivoDoNaoEncontrado(codigo);
        if (gravados.has(arquivo)) throw new Error(`Duas páginas no mesmo arquivo: ${arquivo}`);
        gravados.add(arquivo);
        const destino = path.join(DIST, ...arquivo.split('/'));
        fs.mkdirSync(path.dirname(destino), { recursive: true });
        const cabeca = cabecaDoNaoEncontrado({ t: tradutor(codigo), codigo });
        fs.writeFileSync(destino, montarPagina(modelo, { cabeca, html, dadosIniciais: comAtendimento({ naoEncontrado: { codigo } }) }));
    }
    for (const { codigo, texto } of htaccessDosIdiomas) {
        const pasta = path.join(DIST, codigo.toLowerCase());
        fs.mkdirSync(pasta, { recursive: true });
        fs.writeFileSync(path.join(pasta, '.htaccess'), texto);
    }
    const redirecionados = htaccessDosIdiomas.reduce((n, h) => n + h.regras.redirecionar.length, 0);
    const removidosAqui = htaccessDosIdiomas.reduce((n, h) => n + h.regras.removidos.length, 0);
    console.log(`Servidor: página "não encontrada" (404) e .htaccess em ${htaccessDosIdiomas.length} idioma(s); ${redirecionados} endereço(s) antigo(s) da Central com 301 e ${removidosAqui} com 410.`);

    for (const { endereco, indice } of Object.values(indicesGravados)) {
        const destino = path.join(DIST, ...endereco.split('/').filter(Boolean));
        fs.mkdirSync(path.dirname(destino), { recursive: true });
        fs.writeFileSync(destino, JSON.stringify(indice));
    }

    // PDFs dos modelos grátis (um por modelo em cada idioma), dos mesmos dados das páginas.
    for (const nome of ['modelos-pdf']) fs.rmSync(path.join(DIST, nome), { recursive: true, force: true });
    const feitos = await gerarPdfs({ dist: DIST, itens: pdfs, aoAvisar: (texto) => console.log(texto) });
    console.log(`PDFs dos modelos grátis: ${pdfs.length} (${feitos.gerados} desenhados agora, ${feitos.guardados} já guardados).`);

    // Um sitemap por idioma e o índice deles em sitemap.xml (src/seo/sitemap.js). Arquivos de um build antigo que não
    // existem mais (idioma retirado) saem do dist.
    const noSitemap = paginas.filter((p) => indexavel(p.pagina));
    for (const nome of fs.readdirSync(DIST)) if (/^sitemap-.*\.xml$/.test(nome)) fs.rmSync(path.join(DIST, nome));
    const sitemaps = [];
    for (const { codigo } of IDIOMAS) {
        const doIdioma = noSitemap.filter((p) => p.pagina.codigo === codigo);
        if (!doIdioma.length) continue;
        const arquivo = arquivoDoSitemap(codigo);
        fs.writeFileSync(path.join(DIST, arquivo), gerarSitemap(doIdioma.map((p) => ({
            url: p.cabeca.url, lastmod: p.lastmod ?? null, alternativos: p.cabeca.alternativos,
        }))));
        sitemaps.push({ url: absoluto(`/${arquivo}`), lastmod: maisRecente(doIdioma.map((p) => p.lastmod)) });
    }
    fs.writeFileSync(path.join(DIST, 'sitemap.xml'), gerarIndiceDeSitemaps(sitemaps));
    fs.writeFileSync(path.join(DIST, 'robots.txt'), gerarRobots());
    fs.writeFileSync(path.join(DIST, 'llms.txt'), gerarLlms({ tradutor, indices: ajuda?.indices ?? {}, modelos: modelos.porIdioma }));

    const porTipo = {};
    for (const p of paginas) porTipo[p.pagina.tipo] = (porTipo[p.pagina.tipo] ?? 0) + 1;
    console.log(`Páginas prontas: ${paginas.length} (${Object.entries(porTipo).map(([k, v]) => `${k} ${v}`).join(', ')}).`);
    console.log(`sitemap.xml: índice de ${sitemaps.length} sitemap(s), um por idioma, com ${noSitemap.length} endereço(s); robots.txt e llms.txt gravados.`);

    // Conferência de tudo o que foi gravado: título, descrição, canonical, hreflang recíproco, dados estruturados,
    // texto visível, sitemap, robots.txt e llms.txt. Qualquer problema para o build.
    const conferencia = conferirDist(DIST);
    if (conferencia.problemas.length) {
        for (const problema of conferencia.problemas.slice(0, 50)) console.error(`  ${problema}`);
        throw new Error(`${conferencia.problemas.length} problema(s) nas páginas prontas (lista acima)`);
    }
    console.log(`Conferência: ${conferencia.paginas} página(s) pronta(s) sem problema.`);

    // De onde veio o conteúdo deste dist, para o pacote da Hostinger (npm run pacote) recusar um dist de teste.
    // Fica em dist-ssr (não vai para o servidor) e é refeito a cada build.
    fs.writeFileSync(ORIGEM, JSON.stringify({
        conteudo: ajudaLocal || legalLocal || atendimentoLocal || semFirestore ? 'teste' : 'firestore',
        geradoEm: new Date().toISOString(),
        commit: commitAtual(),
        paginas: paginas.length,
        whatsappGravado: Boolean(atendimento),
        idiomasDaCentral: Object.keys(ajuda?.indices ?? {}),
    }, null, 2));
}

principal().catch((erro) => {
    console.error(`\nERRO nas páginas prontas: ${erro.message}`);
    if (erro.cause?.stack) console.error(erro.cause.stack);
    process.exit(1);
});
