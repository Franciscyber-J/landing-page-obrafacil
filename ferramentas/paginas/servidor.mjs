// O .htaccess de cada pasta de idioma (dist/<idioma>/.htaccess), gravado pelo build junto com as páginas prontas
// (ferramentas/paginas/gerar.mjs). Vai no mesmo zip das páginas, então as regras e as páginas nunca ficam fora de
// sincronia. Ele tem só:
//   - ErrorDocument 404: endereço do idioma que não existe responde 404 com a página "não encontrada" do idioma
//     (404/<idioma>.html, noindex);
//   - Redirect 301: endereço antigo de artigo ou assunto da Central (o id, em português, que estava no ar antes de
//     os endereços serem traduzidos) → o endereço certo daquele artigo ou assunto neste idioma;
//   - Redirect gone (410): artigo publicado em outro idioma que não existe neste (ferramenta só do Brasil), pelo id.
//
// Por que aqui, e não no .htaccess da raiz: são ~200 endereços por idioma (5.000 nos 29) que mudam a cada publicação
// de artigos. Na raiz, o Apache leria todos a cada pedido do site (imagens e scripts também); aqui, só os pedidos da
// pasta do idioma leem o arquivo do idioma, e o "Redirect" compara texto (não monta expressão regular). O arquivo não
// tem regra do mod_rewrite: as regras da raiz continuam valendo para a pasta inteira (uma regra de reescrita aqui
// faria o servidor ignorar as da raiz). As regras da raiz rodam antes (páginas prontas, barra no fim, 410 e 301 de
// src/ajuda/antigos.js); só o que nenhuma delas atende chega a estas.
//
// O Apache compara o "Redirect" com o endereço já sem os %XX (UTF-8, como a pasta e o arquivo da página); o destino
// vai com os %XX (só ASCII no cabeçalho Location).

import {
    ARTIGOS_RETIRADOS, ASSUNTOS_RENOMEADOS, caminhoDoAssuntoAntigo, caminhosDoArtigoRetirado,
} from '../../src/ajuda/antigos.js';
import { criarRotas } from '../../src/ajuda/enderecos.js';
import { idiomaDoConteudo } from '../../src/ajuda/idiomas.js';
import { caminhoArtigo, caminhoAssunto, idioma } from '../../src/i18n/idiomas.js';
import { arquivoDoNaoEncontrado } from '../../src/seo/paginas.js';

// Endereço que pode ir numa linha do .htaccess sem aspas: começa com "/" e não tem espaço, aspas, barra invertida nem
// caractere de controle (as palavras de endereço do site já seguem palavraDeEnderecoValida, src/i18n/idiomas.js).
const SEGURO = /^\/[^\s"'\\<>\u0000-\u001F\u007F]+$/u;

function seguro(caminho) {
    if (!SEGURO.test(caminho)) throw new Error(`endereço que não pode ir no .htaccess: ${JSON.stringify(caminho)}`);
    return caminho;
}

// Endereços que o .htaccess da raiz já atende (src/ajuda/antigos.js): aqui não se repetem.
function daRaiz(codigo) {
    const lista = new Set();
    for (const a of ARTIGOS_RETIRADOS) if (a.idioma === codigo) for (const c of caminhosDoArtigoRetirado(a)) lista.add(c);
    for (const a of ASSUNTOS_RENOMEADOS) if (a.idioma === codigo) lista.add(caminhoDoAssuntoAntigo(a));
    return lista;
}

// Regras da Central de um idioma do site.
//   codigo: idioma do site (pt-BR, en-GB...); indice: o índice publicado da Central no idioma dos artigos dele (ou
//   null); ids: todos os ids de artigo publicados em algum idioma; caminhos: Set dos endereços das páginas prontas
//   (como cabeca.caminho, sem %XX).
// Devolve { redirecionar: [[antigo, novo]], removidos: [antigo], problemas: [texto] }, em ordem de endereço.
export function regrasDaCentral({ codigo, indice, ids, caminhos }) {
    const redirecionar = new Map();
    const removidos = new Set();
    const problemas = [];
    if (!indice) return { redirecionar: [], removidos: [], problemas };
    const rotas = criarRotas(codigo);
    const jaNaRaiz = daRaiz(codigo);
    // O "Redirect" vale também para o que vem depois do endereço (/a/b/... → /novo/b/...): um endereço antigo que é o
    // começo do endereço de uma página (a pasta dos assuntos, por exemplo) tiraria a página do ar.
    const pastas = new Set();
    for (const c of caminhos) {
        const partes = c.split('/');
        for (let n = 2; n < partes.length; n++) pastas.add(partes.slice(0, n).join('/'));
    }
    const pular = (antigo) => {
        if (caminhos.has(antigo) || jaNaRaiz.has(antigo)) return true;
        if (pastas.has(antigo)) {
            problemas.push(`${codigo}: o endereço antigo ${antigo} é o começo do endereço de páginas que existem; não foi gravado`);
            return true;
        }
        return false;
    };

    const doIdioma = new Set(indice.artigos.map((a) => a.id));
    for (const a of indice.artigos) {
        const antigo = caminhoArtigo(codigo, a.id);
        const novo = rotas.artigo(a.slug);
        if (antigo === novo || pular(antigo)) continue;
        if (!caminhos.has(novo)) {
            problemas.push(`${codigo}: o artigo ${a.id} não tem página pronta (${novo}); o 301 de ${antigo} não foi gravado`);
            continue;
        }
        redirecionar.set(antigo, novo);
    }
    for (const m of indice.modulos) {
        const antigo = caminhoAssunto(codigo, m.id);
        const novo = rotas.assunto(m);
        if (antigo === novo || pular(antigo)) continue;
        if (!caminhos.has(novo)) {
            problemas.push(`${codigo}: o assunto ${m.id} não tem página pronta (${novo}); o 301 de ${antigo} não foi gravado`);
            continue;
        }
        if (redirecionar.has(antigo)) {
            problemas.push(`${codigo}: ${antigo} é o endereço antigo de um artigo e de um assunto ao mesmo tempo`);
            continue;
        }
        redirecionar.set(antigo, novo);
    }
    for (const id of ids) {
        if (doIdioma.has(id)) continue;
        const antigo = caminhoArtigo(codigo, id);
        if (pular(antigo) || redirecionar.has(antigo)) continue;
        removidos.add(antigo);
    }
    const ordem = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
    return {
        redirecionar: [...redirecionar].sort(([a], [b]) => ordem(a, b)),
        removidos: [...removidos].sort(ordem),
        problemas,
    };
}

// Texto do dist/<idioma>/.htaccess. regras: o resultado de regrasDaCentral (ou nada, sem a Central).
export function htaccessDoIdioma(codigo, regras = { redirecionar: [], removidos: [] }) {
    const i = idioma(codigo);
    if (!i) throw new Error(`Idioma desconhecido: ${codigo}`);
    const l = [
        `# ${i.codigo} — gerado pelo "npm run build" (ferramentas/paginas/servidor.mjs). Não edite: muda a cada build e vai`,
        '# no zip junto com as páginas. As regras de endereço do site ficam no .htaccess da raiz (hospedagem/.htaccess).',
        '',
        '# Endereço deste idioma que não existe: 404 com a página "não encontrada" do idioma (noindex).',
        `ErrorDocument 404 /${arquivoDoNaoEncontrado(codigo)}`,
    ];
    if (regras.redirecionar.length) {
        l.push('');
        l.push(`# Central de Ajuda (${idiomaDoConteudo(codigo)}): endereço antigo de artigo ou assunto (o id) → endereço deste idioma.`);
        for (const [antigo, novo] of regras.redirecionar) l.push(`Redirect 301 ${seguro(antigo)} ${seguro(encodeURI(novo))}`);
    }
    if (regras.removidos.length) {
        l.push('');
        l.push('# Central de Ajuda: artigo que existe em outro idioma e não neste (ferramenta só do Brasil): 410, removido de vez.');
        for (const antigo of regras.removidos) l.push(`Redirect gone ${seguro(antigo)}`);
    }
    return `${l.join('\n')}\n`;
}

// Lê de volta um .htaccess de idioma (conferência do build e testes): { erro404, redirecionar: Map, removidos: Set }.
export function lerHtaccessDoIdioma(texto) {
    const saida = { erro404: null, redirecionar: new Map(), removidos: new Set(), desconhecidas: [] };
    for (const linha of texto.split('\n')) {
        if (!linha.trim() || linha.startsWith('#')) continue;
        let m;
        if ((m = /^ErrorDocument 404 (\S+)$/.exec(linha))) saida.erro404 = m[1];
        else if ((m = /^Redirect 301 (\S+) (\S+)$/.exec(linha))) saida.redirecionar.set(m[1], decodeURI(m[2]));
        else if ((m = /^Redirect gone (\S+)$/.exec(linha))) saida.removidos.add(m[1]);
        else saida.desconhecidas.push(linha);
    }
    return saida;
}
