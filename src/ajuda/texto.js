// Leitor do texto dos passos. Entende só o que o validador do conteúdo deixa passar:
//   **negrito**, linha começando com "- " (lista) e [texto](artigo:id-do-artigo).
// Todo o resto é mostrado como texto puro. Nada aqui gera HTML: o resultado é uma lista de
// blocos que o componente transforma em elementos React.

const ID_ARTIGO = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const LINK = /^\[([^\]\n]+)\]\(artigo:([^)\s]+)\)/;

// Divide uma linha em pedaços: { tipo: 'texto', texto, negrito } ou
// { tipo: 'link', texto, id, negrito }.
export function lerLinha(linha) {
    const pedacos = [];
    let negrito = false;
    let atual = '';
    const fechar = () => {
        if (atual) pedacos.push({ tipo: 'texto', texto: atual, negrito });
        atual = '';
    };
    // Um "**" sem par não abre negrito: aparece como texto.
    const marcas = (linha.match(/\*\*/g) ?? []).length;
    let marcasValidas = marcas % 2 === 0 ? marcas : marcas - 1;

    let i = 0;
    while (i < linha.length) {
        if (linha.startsWith('**', i) && marcasValidas > 0) {
            fechar();
            negrito = !negrito;
            marcasValidas--;
            i += 2;
            continue;
        }
        if (linha[i] === '[') {
            const m = LINK.exec(linha.slice(i));
            if (m) {
                fechar();
                const id = m[2];
                if (ID_ARTIGO.test(id)) pedacos.push({ tipo: 'link', texto: m[1], id, negrito });
                else pedacos.push({ tipo: 'texto', texto: m[1], negrito });
                i += m[0].length;
                continue;
            }
        }
        atual += linha[i];
        i++;
    }
    fechar();
    return pedacos;
}

// Divide o texto em blocos: { tipo: 'paragrafo', pedacos } ou { tipo: 'lista', itens: [pedacos] }.
export function lerTexto(texto) {
    const blocos = [];
    for (const bruta of String(texto ?? '').split(/\r?\n/)) {
        const linha = bruta.trim();
        if (!linha) continue;
        const item = /^-\s+(.*)$/.exec(linha);
        if (item) {
            const ultimo = blocos[blocos.length - 1];
            if (ultimo && ultimo.tipo === 'lista') ultimo.itens.push(lerLinha(item[1]));
            else blocos.push({ tipo: 'lista', itens: [lerLinha(item[1])] });
        } else {
            blocos.push({ tipo: 'paragrafo', pedacos: lerLinha(linha) });
        }
    }
    return blocos;
}

// ---------- "Veja também" (2.1.0; opção 2B do Francis, 27/12/2026) ----------
// A mesma conta do app (separarVejaTambem, gestao_obras, lib/ajuda/leitor_texto_ajuda.dart): mudou lá, muda aqui.

const SO_PONTUACAO = /^[\s.,;:!。．、，；：！،؛]*$/;
const DOIS_PONTOS_NO_FIM = /[:：]\s*$/;

// O link da linha que só tem ele (com no máximo a pontuação em volta), ou null.
function linkSozinho(pedacos) {
    let link = null;
    for (const p of pedacos) {
        if (p.tipo === 'link') {
            if (link) return null;
            link = p;
        } else if (!SO_PONTUACAO.test(p.texto)) return null;
    }
    return link;
}

// O único link da linha, no fim dela e logo depois dos dois-pontos, e a frase até eles; ou null.
function linkNoFim(pedacos) {
    const onde = pedacos.findIndex((p) => p.tipo === 'link');
    if (onde < 1 || !DOIS_PONTOS_NO_FIM.test(pedacos[onde - 1].texto)) return null;
    if (pedacos.slice(onde + 1).some((p) => p.tipo === 'link' || !SO_PONTUACAO.test(p.texto))) return null;
    const antes = pedacos[onde - 1];
    return { frase: [...pedacos.slice(0, onde - 1), { ...antes, texto: antes.texto.trimEnd() }], link: pedacos[onde] };
}

// Tira do texto do passo os links que viram o cartão "Veja também": o que está sozinho na linha (ou no item da lista) e o que
// fecha o texto depois dos dois-pontos, este só quando é o único assim no passo e a pessoa pode abrir. O link no meio da frase
// continua nela. Devolve { texto: blocos, links: [{ id, texto }] }, na ordem em que aparecem.
export function separarVejaTambem(blocos, podeAbrir = () => true) {
    const texto = [];
    const links = [];
    // Quantos links já tinham saído quando entrou a última linha do texto: o que fecha essa linha vem depois deles.
    let antesDaUltimaLinha = 0;
    for (const b of blocos) {
        if (b.tipo !== 'lista') {
            const link = linkSozinho(b.pedacos);
            if (link) links.push(link);
            else {
                texto.push(b);
                antesDaUltimaLinha = links.length;
            }
            continue;
        }
        const itens = [];
        for (const item of b.itens) {
            const link = linkSozinho(item);
            if (link) links.push(link);
            else {
                itens.push(item);
                antesDaUltimaLinha = links.length;
            }
        }
        if (itens.length) texto.push({ tipo: 'lista', itens });
    }

    const linhas = texto.flatMap((b) => (b.tipo === 'lista' ? b.itens : [b.pedacos]));
    const comLinkNoFim = linhas.filter(linkNoFim);
    if (comLinkNoFim.length === 1 && comLinkNoFim[0] === linhas.at(-1)) {
        const { frase, link } = linkNoFim(linhas.at(-1));
        if (podeAbrir(link.id)) {
            links.splice(antesDaUltimaLinha, 0, link);
            const ultimo = texto.pop();
            texto.push(ultimo.tipo === 'lista'
                ? { tipo: 'lista', itens: [...ultimo.itens.slice(0, -1), frase] }
                : { tipo: 'paragrafo', pedacos: frase });
        }
    }
    return { texto, links: links.map(({ id, texto: t }) => ({ id, texto: t })) };
}
