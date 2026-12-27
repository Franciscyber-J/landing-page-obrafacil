// O que a página de um assunto mostra (2.1.0; opção 1B do Francis, 27/12/2026): o artigo "Comece por aqui", os grupos e o ícone de
// cada artigo. A mesma conta do app (gestao_obras, lib/ajuda/assunto_da_ajuda.dart): mudou lá, muda aqui. O conteúdo vem em cada
// item de indice.modulos (destaques, grupos e icones), publicado por ferramentas/ajuda/src/organizacao.mjs. Índice publicado antes
// disso, sem esses campos: a lista direta, com o ícone do assunto.
import { ICONES } from './icones.js';

// Com menos artigos que isto, o assunto é só a lista: o destaque repetiria quase tudo.
export const MINIMO_PARA_O_DESTAQUE = 4;
// Com menos artigos que isto fora o destaque, a lista é curta e não precisa de grupos.
export const MINIMO_PARA_OS_GRUPOS = 6;

const lista = (v) => (Array.isArray(v) ? v : []);

// itens: os artigos do assunto no idioma, na ordem do índice.
// Devolve { destaque (ou null), passo (a partir de 1), grupos: [{ nome (null = lista direta), itens }] }.
export function arrumarAssunto(modulo, itens) {
    const porId = new Map(itens.map((i) => [i.id, i]));
    let destaque = null;
    let passo = 1;
    if (itens.length >= MINIMO_PARA_O_DESTAQUE) {
        const d = lista(modulo?.destaques).find((x) => porId.has(x?.artigo));
        if (d) {
            destaque = porId.get(d.artigo);
            passo = Number.isInteger(d.passo) && d.passo > 0 ? d.passo : 1;
        }
    }
    const resto = itens.filter((i) => i !== destaque);
    const direta = { destaque, passo, grupos: resto.length ? [{ nome: null, itens: resto }] : [] };
    if (resto.length < MINIMO_PARA_OS_GRUPOS) return direta;

    const faltam = new Set(resto.map((i) => i.id));
    const grupos = [];
    for (const g of lista(modulo?.grupos)) {
        const doGrupo = lista(g?.artigos).filter((id) => faltam.delete(id)).map((id) => porId.get(id));
        if (doGrupo.length && g.nome) grupos.push({ nome: g.nome, itens: doGrupo });
        else for (const i of doGrupo) faltam.add(i.id);
    }
    // Um grupo só (ou nenhum) não separa nada.
    if (grupos.length < 2) return direta;
    // Artigo que não está em grupo nenhum (o validador confere) continua aparecendo, no fim e sem título.
    if (faltam.size) grupos.push({ nome: null, itens: resto.filter((i) => faltam.has(i.id)) });
    return { destaque, passo, grupos };
}

// Ícone do assunto: o conteúdo guarda o nome antigo (Material); o desenho é o do app (iconeDoModulo).
const ICONES_DOS_ASSUNTOS = {
    rocket: 'foguete',
    home_work: 'predio',
    timeline: 'graficoLinha',
    assignment: 'prancheta',
    photo_library: 'foto',
    report_problem: 'aviso',
    fact_check: 'checklist',
    groups: 'pessoas',
    payments: 'dinheiro',
    account_balance_wallet: 'carteira',
    inventory_2: 'caixa',
    calculate: 'calculadora',
    visibility: 'olho',
    manage_accounts: 'pessoas',
    route: 'rota',
};

export function iconeDoAssunto(modulo) {
    return ICONES_DOS_ASSUNTOS[modulo?.icone] ?? 'livro';
}

// O desenho do artigo. Conteúdo sem icones, ou nome que o site ainda não tem: o do assunto.
export function iconeDoArtigo(modulo, id) {
    const nome = modulo?.icones?.[id];
    return typeof nome === 'string' && Object.hasOwn(ICONES, nome) ? nome : iconeDoAssunto(modulo);
}

// O assunto traz o ícone de cada artigo? Sem isso, a lista do próprio assunto repetiria o mesmo ícone em toda linha.
export function temIconesProprios(modulo) {
    return Boolean(modulo?.icones) && Object.keys(modulo.icones).length > 0;
}
