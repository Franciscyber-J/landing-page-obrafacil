// llms.txt (formato de https://llmstxt.org): o resumo do ObraFácil para os assistentes de IA (ChatGPT,
// Claude, Perplexity, Gemini) entenderem o produto e citarem as páginas certas. Gerado no build a partir dos
// mesmos textos, preços e endereços do site: muda sozinho quando eles mudam.
// Inglês primeiro (o idioma internacional do site) e depois português (o idioma de referência).

import { IDIOMAS, INTERNACIONAL, REFERENCIA, caminhoAjuda, caminhoIa, caminhoInicio, caminhoLegal, caminhoModelos, caminhoSuporte, caminhoTrazer, idioma } from '../i18n/idiomas.js';
import { caminhoDoModelo, gruposComModelos, modeloPeloId, DIARIO } from '../modelos/modelos.js';
import { casasNaTela, precosDoIdioma } from '../i18n/pricing.js';
import { formatarNumero } from '../i18n/formatos.js';
import { EMAIL_SUPORTE, WINDOWS, appStore, googlePlay, linkWhatsApp } from '../links.js';
import { idiomaDoConteudo } from '../ajuda/idiomas.js';
import { criarRotas } from '../ajuda/enderecos.js';
import { NOME, absoluto } from './paginas.js';
import { RECURSOS, perguntasDaInicial } from '../inicio.js';
import { FORMATOS, PERGUNTAS_DE_TRAZER } from '../trazer.js';
import { PERGUNTAS_DA_IA } from '../ia.js';

const PAPEIS = ['gestor', 'engenheiro', 'equipe', 'cliente'];

// Uma linha só (o formato é Markdown: nada de quebra no meio de um item) e sem os ** de destaque dos títulos.
const limpo = (texto) => String(texto ?? '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const lista = (valor) => (Array.isArray(valor) ? valor : []);

// Com o código da moeda (BRL 99,90, MXN 299,00): o "$" sozinho seria dólar, peso ou real para quem lê.
// Casas como na página de preços (IDR 249.000, sem centavos) e algarismos 0-9.
function preco(codigo, valor, moeda) {
    try {
        const casas = casasNaTela(moeda);
        return formatarNumero(codigo, Number(valor), {
            style: 'currency', currency: moeda, currencyDisplay: 'code', minimumFractionDigits: casas, maximumFractionDigits: casas,
        });
    } catch {
        return `${moeda} ${valor}`;
    }
}

// Modelos grátis (src/modelos): a lista, o diário de obra e os 27 checklists do app, por grupo, com o endereço de cada um.
function secaoDosModelos(t, codigo, dados, titulo, s) {
    titulo(t('modelos.nav'));
    s.push(limpo(t('modelos.indice.texto')), '', limpo(t('modelos.app.planosChecklist')), '');
    s.push(`- [${limpo(t('modelos.indice.metaTitulo'))}](${absoluto(caminhoModelos(codigo))})`);
    const diario = modeloPeloId(dados, codigo, DIARIO);
    s.push(`- [${limpo(t('modelos.diario.nome'))}](${absoluto(caminhoDoModelo(codigo, diario))}): ${limpo(t('modelos.diario.metaDescricao'))}`);
    for (const g of gruposComModelos(dados, codigo)) {
        s.push(`- ${limpo(g.nome)}: ${g.modelos.map((m) => `[${limpo(m.nome)}](${absoluto(caminhoDoModelo(codigo, m))})`).join(', ')}`);
    }
}

function secaoDoIdioma(t, codigo, indice, modelos) {
    const s = [];
    const titulo = (texto) => s.push('', `## ${limpo(texto)}`, '');
    const nomeDoIdioma = idioma(codigo).nome;

    titulo(`${t('seo.llms.sobre')} (${nomeDoIdioma})`);
    s.push(limpo(t('seo.app.descricao')), '', limpo(t('seo.llms.paraQuem')), '', limpo(t('hero.subtitulo')), '');
    s.push(`- ${limpo(t('seo.llms.plataformas'))}: ${limpo(t('hero.plataformas'))}`);
    s.push(`- Google Play: ${googlePlay(codigo)}`, `- App Store: ${appStore()}`, `- Windows: ${WINDOWS}`);

    titulo(t('seo.llms.recursos'));
    for (const { id } of RECURSOS) s.push(`- **${limpo(t(`recursos.itens.${id}.titulo`))}**: ${limpo(t(`recursos.itens.${id}.texto`))}`);
    s.push(`- **${limpo(t('cliente.titulo'))}** ${limpo(t('cliente.texto'))}`);

    titulo(t('seo.llms.papeis'));
    s.push(limpo(t('equipe.texto')), '');
    for (const id of PAPEIS) s.push(`- **${limpo(t(`equipe.papeis.${id}.nome`))}**: ${limpo(t(`equipe.papeis.${id}.desc`))}`);

    // Só no idioma que tem a página da IA (rotas.ia).
    if (caminhoIa(codigo)) {
        titulo(t('ia.nome'));
        s.push(limpo(t('ia.metaDescricao')), '', limpo(t('ia.soPagos')), '');
        s.push(`- [${limpo(t('ia.metaTitulo'))}](${absoluto(caminhoIa(codigo))})`);
        for (const id of PERGUNTAS_DA_IA) s.push(`- **${limpo(t(`ia.faq.itens.${id}.p`))}** ${limpo(t(`ia.faq.itens.${id}.r`))}`);
    }

    // Só no idioma que tem a página de trazer a obra de um arquivo (rotas.trazer).
    if (caminhoTrazer(codigo)) {
        titulo(t('trazer.nome'));
        s.push(limpo(t('trazer.texto')), '');
        s.push(`- [${limpo(t('trazer.metaTitulo'))}](${absoluto(caminhoTrazer(codigo))})`);
        for (const { id, arquivo } of FORMATOS) s.push(`- **${limpo(t(`trazer.pagina.formatos.itens.${id}.nome`))}** (${arquivo}): ${limpo(t(`trazer.pagina.formatos.itens.${id}.texto`))}`);
        for (const id of PERGUNTAS_DE_TRAZER) s.push(`- **${limpo(t(`trazer.pagina.faq.itens.${id}.p`))}** ${limpo(t(`trazer.pagina.faq.itens.${id}.r`))}`);
    }

    titulo(t('seo.llms.planos'));
    s.push(`- **${limpo(t('pricing.gratis.nome'))}** (${limpo(t('pricing.gratisPreco'))}): ${limpo(t('pricing.gratis.desc'))} ${lista(t('pricing.gratis.itens', { returnObjects: true })).map(limpo).join('; ')}.`);
    s.push(`- **${limpo(t('pricing.obraUnica.nome'))}**: ${limpo(t('pricing.obraUnica.desc'))} ${lista(t('pricing.obraUnica.itens', { returnObjects: true })).map(limpo).join('; ')}.`);
    s.push(`- **PRO**: ${limpo(t('pricing.pro.desc'))} ${lista(t('pricing.pro.itens', { returnObjects: true })).map(limpo).join('; ')}.`);
    s.push(`- ${limpo(t('pricing.renovacao'))}`, `- ${limpo(t('pricing.lojas'))}`, `- ${limpo(t('pricing.addons'))}`);
    s.push('', `${limpo(t('seo.llms.precosPorIdioma'))}:`, '');
    for (const i of IDIOMAS) {
        const p = precosDoIdioma(i.codigo);
        const linha = t('seo.llms.precoLinha', {
            mensal: preco(i.codigo, p.mensal, p.moeda),
            anual: preco(i.codigo, p.anual, p.moeda),
            ouMensal: preco(i.codigo, p.obraUnicaMensal, p.moeda),
            ouAnual: preco(i.codigo, p.obraUnicaAnual, p.moeda),
        });
        s.push(`- [${i.nome}](${absoluto(caminhoInicio(i.codigo, 'precos'))}): ${limpo(linha)}`);
    }

    titulo(t('faq.title'));
    for (const { p, r } of perguntasDaInicial(t, codigo)) s.push(`- **${limpo(p)}** ${limpo(r)}`);

    titulo(t('seo.llms.paginas'));
    s.push(`- [${limpo(t('seo.inicio.titulo'))}](${absoluto(caminhoInicio(codigo))}): ${limpo(t('seo.inicio.descricao'))}`);
    s.push(`- [${limpo(t('seo.ajuda.titulo'))}](${absoluto(caminhoAjuda(codigo))}): ${limpo(t('seo.ajuda.descricao'))}`);
    s.push(`- [${limpo(t('modelos.indice.metaTitulo'))}](${absoluto(caminhoModelos(codigo))}): ${limpo(t('modelos.indice.metaDescricao'))}`);
    s.push(`- [${limpo(t('suporte.metaTitulo'))}](${absoluto(caminhoSuporte(codigo))}): ${limpo(t('suporte.metaDescricao'))}`);
    s.push(`- [${limpo(t('footer.terms'))}](${absoluto(caminhoLegal(codigo, 'termos'))})`);
    s.push(`- [${limpo(t('footer.privacy'))}](${absoluto(caminhoLegal(codigo, 'privacidade'))})`);

    if (modelos) secaoDosModelos(t, codigo, modelos, titulo, s);

    if (indice) {
        const rotas = criarRotas(codigo);
        const essenciais = indice.artigos.filter((a) => a.prioritario);
        if (essenciais.length) {
            titulo(`${t('ajuda.titulo')}: ${t('ajuda.essenciaisTitulo')}`);
            for (const a of essenciais) s.push(`- [${limpo(a.titulo)}](${absoluto(rotas.artigo(a.slug))}): ${limpo(a.resumo)}`);
        }
        titulo(`${t('ajuda.titulo')}: ${t('ajuda.assuntosTitulo')}`);
        for (const m of indice.modulos) s.push(`- [${limpo(m.nome)}](${absoluto(rotas.assunto(m))})${m.descricao ? `: ${limpo(m.descricao)}` : ''}`);
    }

    titulo(t('footer.contato'));
    s.push(`- [${limpo(t('suporte.metaTitulo'))}](${absoluto(caminhoSuporte(codigo))})`);
    s.push(`- ${limpo(t('suporte.emailTitulo'))}: ${EMAIL_SUPORTE}`);
    s.push(`- ${limpo(t('suporte.whatsappTitulo'))}: ${linkWhatsApp(t('whatsapp.message'))}`);
    return s;
}

// tradutor(codigo) → t do idioma; indices: { <idioma dos artigos>: índice da Central } (pode faltar); modelos:
// { <idioma do site>: dados dos modelos grátis (src/modelos/dados) } (pode faltar).
export function gerarLlms({ tradutor, indices = {}, modelos = {} }) {
    const en = tradutor(INTERNACIONAL);
    const linhas = [`# ${NOME}`, '', `> ${limpo(en('seo.app.descricao'))}`, ''];
    linhas.push(`${limpo(en('seo.llms.idiomas'))}:`, '');
    for (const i of IDIOMAS) linhas.push(`- [${i.nome}](${absoluto(caminhoInicio(i.codigo))})`);
    for (const codigo of [INTERNACIONAL, REFERENCIA]) {
        linhas.push(...secaoDoIdioma(tradutor(codigo), codigo, indices[idiomaDoConteudo(codigo)] ?? null, modelos[codigo] ?? null));
    }
    const todos = indices[idiomaDoConteudo(INTERNACIONAL)];
    if (todos) {
        const rotas = criarRotas(INTERNACIONAL);
        const modulos = new Map(todos.modulos.map((m) => [m.id, m.nome]));
        linhas.push('', '## Optional', '', `${limpo(en('seo.llms.todosArtigos'))}:`, '');
        for (const a of todos.artigos) linhas.push(`- [${limpo(a.titulo)}](${absoluto(rotas.artigo(a.slug))}) (${limpo(modulos.get(a.modulo) ?? '')}): ${limpo(a.resumo)}`);
    }
    linhas.push('');
    return linhas.join('\n');
}
