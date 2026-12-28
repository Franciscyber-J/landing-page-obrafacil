#!/usr/bin/env node
// Ferramenta dos idiomas do site. Mesma ideia do gen_locale_arbs.py do app: um lugar para
// cadastrar o idioma, textos-base completos, variantes só com o que muda e uma lista de pendências.
//
//   npm run idiomas                        confere tudo e refaz src/i18n/textos/PENDENCIAS.md
//   npm run idiomas -- novo fr-FR          cria o arquivo de textos e o pacote para tradução
//   npm run idiomas -- exportar fr-FR      (re)gera ferramentas/idiomas/a-traduzir/fr-FR.json
//          [--de pt-BR]                    idioma de origem do pacote (padrão: inglês, ou a base da variante)
//          [--tudo]                        inclui os textos já traduzidos (para revisar)
//   npm run idiomas -- importar fr-FR      junta o pacote traduzido em src/i18n/textos/fr-FR.json
//   npm run idiomas -- plurais [ar-SA ...] formas de plural de cada idioma (cadastrado ou não) e as que faltam
//
// Erros (param o build): chave que não existe no pt-BR, placeholder {{x}} diferente, texto vazio,
// tipo diferente (lista × texto), cadastro inválido, texto do pt-BR com {{count}} que não é plural (o número
// apareceria sempre com a mesma palavra: "1 artigos"). Pendências (não param): textos que faltam traduzir, inclusive
// as formas de plural que a língua usa (zero, one, two, few, many, other, pela regra do Intl.PluralRules, a mesma do
// i18next); enquanto faltar, o site mostra o texto do próximo idioma da cadeia.

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PASTA_TEXTOS = path.join(RAIZ, 'src', 'i18n', 'textos');
const PASTA_PACOTES = path.join(RAIZ, 'ferramentas', 'idiomas', 'a-traduzir');
const ARQUIVO_PENDENCIAS = path.join(PASTA_TEXTOS, 'PENDENCIAS.md');
const PASTA_BANDEIRAS = path.join(RAIZ, 'node_modules', 'flag-icons', 'flags', '4x3');

const importar = (rel) => import(pathToFileURL(path.join(RAIZ, rel)).href);
const { IDIOMAS, REFERENCIA, INTERNACIONAL, SECOES, CAMPANHAS, cadeia, idioma, palavraDeEnderecoValida } = await importar('src/i18n/idiomas.js');
const { APPLE_PRICES } = await importar('src/i18n/pricing.js');

// Textos das páginas de campanha (CAMPANHAS em src/i18n/idiomas.js: /black é só do Brasil): ficam só no idioma da
// campanha. Não são pedidos nos outros idiomas (não entram como "a traduzir") e, escritos em outro idioma, são erro
// (a oferta não existe lá). Hoje toda campanha é do pt-BR, o idioma de referência, onde toda chave nasce.
function idiomaDaChave(chave) {
    const nome = chave.split('.')[0];
    return Object.hasOwn(CAMPANHAS, nome) ? CAMPANHAS[nome] : null;
}

// Textos da página da IA (ia.* e a linha dela na comparação dos planos): só são pedidos no idioma que tem a palavra do
// endereço da página (rotas.ia em registro.js). Sem a palavra, o site não mostra nada disso naquele idioma.
const DA_PAGINA_DA_IA = /^(ia\..+|pricing\.comparar\.ia(Nota)?)$/;
// O mesmo com o que fala de trazer a obra de um arquivo (rotas.trazer).
const DE_TRAZER = /^(trazer\..+|pricing\.comparar\.trazer\w*)$/;
function semAPagina(chave, codigo) {
    const { rotas } = idioma(codigo) ?? { rotas: {} };
    return (DA_PAGINA_DA_IA.test(chave) && !rotas.ia) || (DE_TRAZER.test(chave) && !rotas.trazer);
}

const CATEGORIAS = ['zero', 'one', 'two', 'few', 'many', 'other'];
const SUFIXO_PLURAL = new RegExp(`^(.*)_(${CATEGORIAS.join('|')})$`);
// Palavras dos endereços (rotas do cadastro): na escrita do idioma, pela mesma regra do slug dos artigos
// (palavraDeEnderecoValida, em src/i18n/idiomas.js).
const PARECE_PREFIXO = /^[a-z]{2}(-[a-z]{2})?$/;

// ---------- Utilidades ----------

function achatar(obj, prefixo = '', saida = new Map()) {
    for (const [k, v] of Object.entries(obj)) {
        const chave = prefixo ? `${prefixo}.${k}` : k;
        if (v && typeof v === 'object' && !Array.isArray(v)) achatar(v, chave, saida);
        else saida.set(chave, v);
    }
    return saida;
}

// Monta o objeto aninhado na ordem das chaves do pt-BR (chaves fora dele vão para o fim).
function montar(mapa, ordem) {
    const chaves = [...mapa.keys()].sort((a, b) => posicao(ordem, a) - posicao(ordem, b));
    const saida = {};
    for (const chave of chaves) {
        const partes = chave.split('.');
        let alvo = saida;
        for (const p of partes.slice(0, -1)) alvo = alvo[p] ??= {};
        alvo[partes[partes.length - 1]] = mapa.get(chave);
    }
    return saida;
}

function posicao(ordem, chave) {
    if (ordem.has(chave)) return ordem.get(chave);
    const m = chave.match(SUFIXO_PLURAL);
    if (m) {
        for (const c of CATEGORIAS) if (ordem.has(`${m[1]}_${c}`)) return ordem.get(`${m[1]}_${c}`) + CATEGORIAS.indexOf(m[2]) / 10;
    }
    return Number.MAX_SAFE_INTEGER;
}

function placeholders(valor) {
    const textos = Array.isArray(valor) ? valor : [valor];
    const nomes = new Set();
    for (const t of textos) {
        for (const m of String(t).matchAll(/\{\{\s*([^,}\s]+)[^}]*\}\}/g)) nomes.add(m[1]);
    }
    return [...nomes].sort().join(',');
}

function categoriasDe(codigo) {
    try {
        const cats = new Intl.PluralRules(codigo).resolvedOptions().pluralCategories;
        return [...cats].sort((a, b) => CATEGORIAS.indexOf(a) - CATEGORIAS.indexOf(b));
    } catch {
        return ['one', 'other'];
    }
}

// Inteiros de 0 a 1000 que caem numa forma de plural do idioma (exemplos e "forma fixa").
const INTEIROS = Array.from({ length: 1001 }, (_, n) => n);
function numerosDaForma(codigo, categoria) {
    if (categoria === 'zero') return [0]; // o i18next usa _zero para o 0 em qualquer língua, se existir
    let regras;
    try {
        regras = new Intl.PluralRules(codigo);
    } catch {
        return [];
    }
    return INTEIROS.filter((n) => regras.select(n) === categoria);
}

// Forma fixa: vale para um número só (zero; one = 1 em inglês; two = 2 em árabe). Nela o texto pode trazer a palavra
// no lugar do número ("um artigo", "مقالان"), então o {{count}} pode faltar. Nas outras ele é obrigatório.
function formaFixa(codigo, categoria) {
    return numerosDaForma(codigo, categoria).length === 1;
}

// Erro de {{...}} de um texto em relação ao pt-BR (null se estiver certo). Forma de plural: comparada com a forma
// "other" do pt-BR (a dos números em geral), porque cada língua tem as próprias formas.
function erroDePlaceholder(valor, original, chave, codigo, ehPlural) {
    const esperado = placeholders(original);
    const veio = placeholders(valor);
    if (veio === esperado) return null;
    const lista = (p) => p.split(',').filter(Boolean);
    const categoria = ehPlural ? chave.match(SUFIXO_PLURAL)[2] : null;
    const semCount = lista(esperado).filter((n) => n !== 'count').join(',');
    if (categoria && lista(esperado).includes('count') && veio === semCount && formaFixa(codigo, categoria)) return null;
    return `tem {{...}} diferente do ${REFERENCIA} (esperado: ${esperado || 'nenhum'}; veio: ${veio || 'nenhum'})`;
}

function lerJson(arquivo) {
    return JSON.parse(fs.readFileSync(arquivo, 'utf8'));
}

function gravarJson(arquivo, dados) {
    fs.mkdirSync(path.dirname(arquivo), { recursive: true });
    fs.writeFileSync(arquivo, `${JSON.stringify(dados, null, 4)}\n`);
}

const arquivoDe = (codigo) => path.join(PASTA_TEXTOS, `${codigo}.json`);

// ---------- Leitura ----------

function carregarTextos(erros) {
    const textos = new Map();
    for (const nome of fs.readdirSync(PASTA_TEXTOS).filter((n) => n.endsWith('.json'))) {
        const codigo = nome.replace(/\.json$/, '');
        try {
            textos.set(codigo, achatar(lerJson(path.join(PASTA_TEXTOS, nome))));
        } catch (e) {
            erros.push(`textos/${nome}: JSON inválido (${e.message})`);
            textos.set(codigo, new Map());
        }
    }
    return textos;
}

// Valor de uma chave para um idioma seguindo a cadeia (variante → base → inglês → português).
function resolver(textos, codigo, chave) {
    for (const c of cadeia(codigo)) {
        const v = textos.get(c)?.get(chave);
        if (v !== undefined) return { valor: v, de: c };
    }
    return { valor: undefined, de: null };
}

// Chaves de plural do pt-BR: base → categorias usadas no pt-BR.
function pluraisDaReferencia(ref) {
    const plurais = new Map();
    for (const chave of ref.keys()) {
        const m = chave.match(SUFIXO_PLURAL);
        if (!m) continue;
        if (!plurais.has(m[1])) plurais.set(m[1], new Set());
        plurais.get(m[1]).add(m[2]);
    }
    // Só conta como plural se tiver _other (ex.: "tipo_fluxo" não é plural).
    for (const [base, cats] of plurais) if (!cats.has('other')) plurais.delete(base);
    return plurais;
}

// Chaves que o idioma precisa ter: as do pt-BR, trocando cada plural pelas categorias do idioma (sem as das
// campanhas de outro idioma e as da página da IA onde ela não existe, que nem entram no pacote para tradução).
function chavesNecessarias(ref, plurais, codigo) {
    const cats = categoriasDe(codigo);
    const lista = [];
    const feitos = new Set();
    for (const chave of ref.keys()) {
        if ((idiomaDaChave(chave) ?? codigo) !== codigo || semAPagina(chave, codigo)) continue;
        const m = chave.match(SUFIXO_PLURAL);
        if (m && plurais.has(m[1])) {
            if (feitos.has(m[1])) continue;
            feitos.add(m[1]);
            for (const c of cats) lista.push(`${m[1]}_${c}`);
        } else {
            lista.push(chave);
        }
    }
    return lista;
}

// Valor do pt-BR equivalente (para plural, a categoria parecida ou "other").
function daReferencia(ref, plurais, chave) {
    if (ref.has(chave)) return ref.get(chave);
    const m = chave.match(SUFIXO_PLURAL);
    if (m && plurais.has(m[1])) return ref.get(`${m[1]}_other`);
    return undefined;
}

// Formas de plural que faltam: texto com plural → categorias (a partir da lista do que falta traduzir).
function pluraisFaltando(faltam, plurais) {
    const saida = new Map();
    for (const chave of faltam) {
        const m = chave.match(SUFIXO_PLURAL);
        if (!m || !plurais.has(m[1])) continue;
        if (!saida.has(m[1])) saida.set(m[1], []);
        saida.get(m[1]).push(m[2]);
    }
    return saida;
}

// "one (1), few (2–4, 22–24…), many (0, 5–20…), other (só decimais)" — formas da língua com exemplos de inteiros.
function descreverFormas(codigo) {
    return categoriasDe(codigo).map((c) => {
        const ns = numerosDaForma(codigo, c);
        if (!ns.length) return `${c} (só em decimal ou número abreviado, como "1 mi": o site não mostra)`;
        const faixas = [];
        for (const n of ns) {
            const ultima = faixas[faixas.length - 1];
            if (ultima && ultima[1] === n - 1) ultima[1] = n;
            else faixas.push([n, n]);
        }
        const texto = faixas.slice(0, 3).map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ');
        return `${c} (${texto}${faixas.length > 3 ? '…' : ''})`;
    }).join(', ');
}

const listaDePlurais = (mapa) => [...mapa].map(([g, cs]) => `\`${g}\` (${cs.join(', ')})`).join('; ');

// ---------- Uso das chaves no código (só informativo) ----------

function chavesSemUso(ref) {
    const fontes = [];
    const varrer = (pasta) => {
        for (const e of fs.readdirSync(pasta, { withFileTypes: true })) {
            const p = path.join(pasta, e.name);
            if (e.isDirectory()) varrer(p);
            else if (/\.(jsx?|mjs)$/.test(e.name) && !e.name.endsWith('.test.js')) fontes.push(fs.readFileSync(p, 'utf8'));
        }
    };
    varrer(path.join(RAIZ, 'src'));
    const codigo = fontes.join('\n');
    const literais = new Set([...codigo.matchAll(/['"`]([\w.-]+)['"`]/g)].map((m) => m[1]));
    const inicios = [...codigo.matchAll(/`([\w.]+)\$\{/g)].map((m) => m[1]);
    const usadas = (chave) => {
        const semPlural = chave.replace(SUFIXO_PLURAL, '$1');
        return literais.has(chave) || literais.has(semPlural) || inicios.some((i) => chave.startsWith(i));
    };
    return [...ref.keys()].filter((k) => !usadas(k));
}

// ---------- Conferência ----------

function conferirCadastro(erros) {
    const vistos = new Set();
    const regioesPorLingua = new Map();
    const palavrasLegais = new Map();
    for (const i of IDIOMAS) {
        const onde = `registro.js (${i.codigo})`;
        if (!/^[a-z]{2}-[A-Z]{2}$/.test(i.codigo)) erros.push(`${onde}: código deve ser idioma de 2 letras + região de 2 letras (ex.: fr-FR)`);
        else if (Intl.getCanonicalLocales(i.codigo)[0] !== i.codigo) erros.push(`${onde}: código fora do padrão BCP 47`);
        if (vistos.has(i.prefixo)) erros.push(`${onde}: código repetido`);
        vistos.add(i.prefixo);
        for (const campo of ['nome', 'curto', 'pais', 'moeda']) if (!i[campo]) erros.push(`${onde}: falta o campo ${campo}`);
        if (i.pais && !/^[A-Z]{2}$/.test(i.pais)) erros.push(`${onde}: pais deve ter 2 letras maiúsculas`);
        else if (i.pais && fs.existsSync(PASTA_BANDEIRAS) && !fs.existsSync(path.join(PASTA_BANDEIRAS, `${i.pais.toLowerCase()}.svg`))) {
            erros.push(`${onde}: não há bandeira para o país ${i.pais}`);
        }
        if (i.moeda && !(i.moeda in APPLE_PRICES.monthly)) erros.push(`${onde}: moeda ${i.moeda} não está na tabela de preços (pricing.js)`);
        if (!['ltr', 'rtl'].includes(i.direcao)) erros.push(`${onde}: direcao deve ser ltr ou rtl`);
        if (i.base) {
            const base = idioma(i.base);
            if (!base) erros.push(`${onde}: base ${i.base} não está cadastrada`);
            else if (base.base) erros.push(`${onde}: a base ${i.base} também é variante; aponte para o idioma-base`);
            else if (base.codigo.split('-')[0] !== i.codigo.split('-')[0]) erros.push(`${onde}: a base ${i.base} é de outra língua`);
        }
        const lingua = i.codigo.split('-')[0];
        for (const r of i.regioes) {
            if (!/^([A-Z]{2}|\d{3})$/.test(r)) erros.push(`${onde}: região inválida "${r}"`);
            const chave = `${lingua}-${r}`;
            if (regioesPorLingua.has(chave)) erros.push(`${onde}: a região ${r} também está em ${regioesPorLingua.get(chave)}`);
            regioesPorLingua.set(chave, i.codigo);
            if (`${lingua}-${r}` === i.codigo || IDIOMAS.some((o) => o.codigo === `${lingua}-${r}`)) erros.push(`${onde}: a região ${r} já é um idioma cadastrado`);
        }
        if (!['a4', 'carta'].includes(i.papel)) erros.push(`${onde}: papel deve ser 'a4' ou 'carta'`);
        const palavras = [['ajuda', i.rotas.ajuda], ['assunto', i.rotas.assunto], ['termos', i.rotas.termos], ['privacidade', i.rotas.privacidade], ['modelos', i.rotas.modelos], ['diario', i.rotas.diario], ...SECOES.map((s) => [`secoes.${s}`, i.rotas.secoes[s]])];
        for (const [campo, valor] of palavras) {
            if (!valor) erros.push(`${onde}: falta rotas.${campo}${i.base ? ' (nem na base)' : ''}`);
            else if (!palavraDeEnderecoValida(valor)) erros.push(`${onde}: rotas.${campo} "${valor}" só pode ter letras da escrita do idioma (minúsculas onde ela tem maiúscula), as marcas dela, números e hífen entre as palavras, em NFC (sem espaço, pontuação nem barra)`);
            else if (campo === 'ajuda' && PARECE_PREFIXO.test(valor)) erros.push(`${onde}: rotas.ajuda "${valor}" parece código de idioma; use uma palavra maior`);
        }
        // Páginas da IA e de trazer a obra de um arquivo: opcionais (o idioma sem a palavra ainda não tem a página) e
        // diferentes das outras primeiras palavras.
        for (const campo of ['ia', 'trazer']) {
            const palavra = i.rotas[campo];
            if (!palavra) continue;
            if (!palavraDeEnderecoValida(palavra)) erros.push(`${onde}: rotas.${campo} "${palavra}" não é uma palavra de endereço válida`);
            const outras = (o) => [o.rotas.ajuda, o.rotas.termos, o.rotas.privacidade, o.rotas.pagamento, o.rotas.perfil, o.rotas.suporte, o.rotas.modelos, o.rotas[campo === 'ia' ? 'trazer' : 'ia']];
            if (IDIOMAS.some((o) => outras(o).includes(palavra))) erros.push(`${onde}: rotas.${campo} "${palavra}" é igual a outra palavra de endereço de algum idioma`);
        }
        if (i.rotas.ajuda && i.rotas.ajuda === i.rotas.assunto) erros.push(`${onde}: rotas.ajuda e rotas.assunto não podem ser iguais`);
        const doIdioma = [i.rotas.ajuda, i.rotas.termos, i.rotas.privacidade].filter(Boolean);
        if (new Set(doIdioma).size !== doIdioma.length) erros.push(`${onde}: rotas.ajuda, rotas.termos e rotas.privacidade precisam ser diferentes`);
        for (const [doc, valor] of [['termos', i.rotas.termos], ['privacidade', i.rotas.privacidade]]) {
            if (!valor) continue;
            const dono = palavrasLegais.get(valor);
            if (dono && dono !== doc) erros.push(`${onde}: rotas.${doc} "${valor}" já é a palavra de outro documento em outro idioma`);
            palavrasLegais.set(valor, doc);
            if (IDIOMAS.some((o) => o.rotas.ajuda === valor)) erros.push(`${onde}: rotas.${doc} "${valor}" é igual à palavra da Central de algum idioma`);
            if (['termos-de-uso', 'politicas-de-privacidade'].includes(valor) && doc !== (valor === 'termos-de-uso' ? 'termos' : 'privacidade')) erros.push(`${onde}: rotas.${doc} "${valor}" é endereço antigo de outro documento`);
        }
        // Modelos grátis: a palavra da página fica no lugar da palavra da Central, dos documentos e das páginas da conta
        // (de qualquer idioma: o site lê a palavra de qualquer idioma em qualquer prefixo).
        const primeiras = (o) => [o.rotas.ajuda, o.rotas.termos, o.rotas.privacidade, o.rotas.pagamento, o.rotas.perfil, o.rotas.suporte];
        if (i.rotas.modelos && IDIOMAS.some((o) => primeiras(o).includes(i.rotas.modelos))) erros.push(`${onde}: rotas.modelos "${i.rotas.modelos}" é igual a outra palavra de endereço de algum idioma`);
        if (i.rotas.diario && IDIOMAS.some((o) => o.rotas.modelos === i.rotas.diario)) erros.push(`${onde}: rotas.diario "${i.rotas.diario}" é igual à palavra dos modelos de algum idioma`);
        const secoes = SECOES.map((s) => i.rotas.secoes[s]).filter(Boolean);
        if (new Set(secoes).size !== secoes.length) erros.push(`${onde}: duas seções com a mesma palavra`);
    }
    if (!idioma(REFERENCIA) || idioma(REFERENCIA).base) erros.push(`registro.js: REFERENCIA (${REFERENCIA}) tem de ser um idioma-base cadastrado`);
    if (!idioma(INTERNACIONAL) || idioma(INTERNACIONAL).base) erros.push(`registro.js: INTERNACIONAL (${INTERNACIONAL}) tem de ser um idioma-base cadastrado`);
}

function conferir() {
    const erros = [];
    const avisos = [];
    conferirCadastro(erros);
    const textos = carregarTextos(erros);
    const ref = textos.get(REFERENCIA) ?? new Map();
    const plurais = pluraisDaReferencia(ref);
    const relatorio = [];

    for (const codigo of textos.keys()) {
        if (!idioma(codigo)) erros.push(`textos/${codigo}.json: idioma não cadastrado em registro.js`);
    }

    // Número no texto: só por plural. {{count}} fora de um plural sai sempre com a mesma palavra ("1 artigos").
    for (const [chave, valor] of ref) {
        const m = chave.match(SUFIXO_PLURAL);
        const ehPlural = m && plurais.has(m[1]);
        const nomes = placeholders(valor).split(',');
        if (!ehPlural && nomes.includes('count')) {
            erros.push(`textos/${REFERENCIA}.json: ${chave} tem {{count}} e não é plural: troque por ${chave}_one e ${chave}_other (e as outras formas do ${REFERENCIA}: ${categoriasDe(REFERENCIA).join(', ')})`);
        }
        if (ehPlural && m[2] === 'other' && !nomes.includes('count')) {
            erros.push(`textos/${REFERENCIA}.json: ${chave} precisa do {{count}} (é a forma dos números em geral)`);
        }
    }

    for (const i of IDIOMAS) {
        const proprio = textos.get(i.codigo);
        const nomeArq = `textos/${i.codigo}.json`;
        if (!proprio) {
            erros.push(`${nomeArq}: arquivo não existe (rode: npm run idiomas -- novo ${i.codigo})`);
            continue;
        }
        const necessarias = chavesNecessarias(ref, plurais, i.codigo);
        const aceitas = new Set(necessarias);
        const cats = categoriasDe(i.codigo);
        for (const [chave, valor] of proprio) {
            const dono = idiomaDaChave(chave);
            if (dono && dono !== i.codigo) {
                erros.push(`${nomeArq}: ${chave} é texto da campanha "${chave.split('.')[0]}", que só existe em ${dono} (CAMPANHAS, src/i18n/idiomas.js): apague daqui`);
                continue;
            }
            const m = chave.match(SUFIXO_PLURAL);
            const ehPlural = m && plurais.has(m[1]);
            if (!aceitas.has(chave) && !(ehPlural && (m[2] === 'zero' || cats.includes(m[2])))) {
                if (ehPlural) avisos.push(`${nomeArq}: ${chave} não é usada em ${i.codigo} (categorias: ${cats.join(', ')})`);
                else erros.push(`${nomeArq}: ${chave} não existe no ${REFERENCIA} (crie no ${REFERENCIA} primeiro ou apague)`);
                continue;
            }
            const original = daReferencia(ref, plurais, chave);
            if (Array.isArray(original) !== Array.isArray(valor)) {
                erros.push(`${nomeArq}: ${chave} deve ser ${Array.isArray(original) ? 'uma lista' : 'um texto'}`);
                continue;
            }
            const vazios = (Array.isArray(valor) ? valor : [valor]).some((v) => typeof v !== 'string' || !v.trim());
            if (vazios) erros.push(`${nomeArq}: ${chave} está vazio`);
            const erroPh = erroDePlaceholder(valor, ehPlural ? ref.get(`${m[1]}_other`) : original, chave, i.codigo, ehPlural);
            if (erroPh) erros.push(`${nomeArq}: ${chave} ${erroPh}`);
        }

        const faltam = [];
        const repetidos = [];
        if (i.base) {
            const base = textos.get(i.base) ?? new Map();
            for (const [chave, valor] of proprio) {
                if (JSON.stringify(base.get(chave)) === JSON.stringify(valor)) repetidos.push(chave);
            }
            // A variante herda os plurais da base com a regra dela (src/i18n/plurais.js); só a forma que a língua da
            // variante usa e a base não tem precisa ser escrita nela.
            const catsBase = categoriasDe(i.base);
            for (const grupo of plurais.keys()) {
                for (const c of cats) {
                    if (!catsBase.includes(c) && !proprio.has(`${grupo}_${c}`)) faltam.push(`${grupo}_${c}`);
                }
            }
        } else {
            for (const chave of necessarias) if (!proprio.has(chave)) faltam.push(chave);
        }
        relatorio.push({ i, faltam, repetidos, cadeia: cadeia(i.codigo), pluraisFaltando: pluraisFaltando(faltam, plurais) });
    }

    return { erros, avisos, relatorio, textos, ref, plurais, semUso: chavesSemUso(ref) };
}

function escreverPendencias({ relatorio, textos, avisos, semUso, plurais }) {
    const linhas = [
        '# Pendências dos idiomas do site',
        '',
        'Gerado por `npm run idiomas`. Não edite: é refeito a cada execução.',
        '',
        'Para traduzir o que falta: `npm run idiomas -- exportar <idioma>`, traduza o arquivo em',
        '`ferramentas/idiomas/a-traduzir/` e rode `npm run idiomas -- importar <idioma>`.',
        'Enquanto um texto faltar, o site mostra o do próximo idioma da cadeia.',
        '',
    ];
    for (const { i, faltam, repetidos, cadeia: c } of relatorio) {
        const tipo = i.codigo === REFERENCIA ? 'referência' : i.base ? `variante de ${i.base}` : 'base';
        linhas.push(`## ${i.codigo} — ${i.nome} (${tipo}) — ${faltam.length} a traduzir`, '');
        linhas.push(`Cadeia: ${c.join(' → ')}`, '');
        if (faltam.length) {
            linhas.push('| Chave | Texto que aparece hoje (idioma) |', '| --- | --- |');
            for (const chave of faltam) {
                const r = resolver(textos, i.codigo, chave);
                const texto = Array.isArray(r.valor) ? r.valor.join(' / ') : String(r.valor ?? '');
                linhas.push(`| \`${chave}\` | ${texto.replace(/\|/g, '\\|').replace(/\n/g, ' ')} (${r.de ?? '—'}) |`);
            }
            linhas.push('');
        }
        if (repetidos.length) {
            linhas.push(`Iguais à base ${i.base} (podem ser apagados de textos/${i.codigo}.json): ${repetidos.map((k) => `\`${k}\``).join(', ')}`, '');
        }
    }
    linhas.push('## Plurais', '');
    linhas.push(`Textos com plural: ${[...plurais.keys()].map((g) => `\`${g}\``).join(', ') || 'nenhum'}. Cada idioma escreve as formas que a língua dele usa`);
    linhas.push('(regra do `Intl.PluralRules`, a mesma que o i18next usa para escolher a forma pelo `count`). Variante herda as formas da');
    linhas.push('base com a regra dela (`src/i18n/plurais.js`). Para um idioma ainda não cadastrado: `npm run idiomas -- plurais ar-SA`.', '');
    linhas.push('| Idioma | Formas (exemplos de números) | Faltam |', '| --- | --- | --- |');
    for (const { i, pluraisFaltando: pf } of relatorio) {
        linhas.push(`| ${i.codigo} | ${descreverFormas(i.codigo)} | ${pf.size ? listaDePlurais(pf) : '—'} |`);
    }
    linhas.push('');
    if (avisos.length) linhas.push('## Avisos', '', ...avisos.map((a) => `- ${a}`), '');
    if (semUso.length) {
        linhas.push('## Textos que o código não usa', '', 'Conferência automática (pode errar em chave montada no código). Se não forem usados, apague do pt-BR e dos outros idiomas.', '');
        linhas.push(...semUso.map((k) => `- \`${k}\``), '');
    }
    fs.writeFileSync(ARQUIVO_PENDENCIAS, linhas.join('\n'));
}

// ---------- Pacote para tradução ----------

function exportar(codigo, opcoes) {
    const alvo = idioma(codigo);
    if (!alvo) throw new Error(`${codigo} não está em src/i18n/registro.js`);
    const { textos, ref, plurais } = conferir();
    const origem = opcoes.de ?? alvo.base ?? INTERNACIONAL;
    if (!idioma(origem)) throw new Error(`--de ${origem}: idioma não cadastrado`);
    const proprio = textos.get(alvo.codigo) ?? new Map();
    const chaves = chavesNecessarias(ref, plurais, alvo.codigo);
    const pacote = {};
    for (const chave of chaves) {
        if (proprio.has(chave) && !opcoes.tudo && !alvo.base) continue;
        if (alvo.base && proprio.has(chave)) {
            pacote[chave] = proprio.get(chave);
            continue;
        }
        let r = resolver(textos, origem, chave);
        if (r.valor === undefined) {
            const m = chave.match(SUFIXO_PLURAL);
            if (m) r = resolver(textos, origem, `${m[1]}_other`);
        }
        pacote[chave] = r.valor;
    }
    const instrucoes = alvo.base
        ? `Variante ${alvo.codigo} de ${alvo.base}. Mude só os textos que são diferentes em ${alvo.nome}; os iguais são descartados ao importar.`
        : `Traduza cada valor para ${alvo.nome} (${alvo.codigo}). Não mude as chaves nem o que está entre {{ }}. **texto** é negrito. Chaves terminadas em _zero, _one, _two, _few, _many, _other são as formas de plural de ${alvo.codigo}, escolhidas pelo número {{count}}: ${descreverFormas(alvo.codigo)}. Na forma que vale para um número só, o {{count}} pode dar lugar à palavra (ex.: "um artigo").`;
    const arquivo = path.join(PASTA_PACOTES, `${alvo.codigo}.json`);
    gravarJson(arquivo, { _instrucoes: instrucoes, _origem: origem, textos: pacote });
    console.log(`Pacote para tradução: ${path.relative(RAIZ, arquivo)} (${Object.keys(pacote).length} textos, origem ${origem}).`);
}

function importarPacote(codigo) {
    const alvo = idioma(codigo);
    if (!alvo) throw new Error(`${codigo} não está em src/i18n/registro.js`);
    const arquivo = path.join(PASTA_PACOTES, `${alvo.codigo}.json`);
    if (!fs.existsSync(arquivo)) throw new Error(`não achei ${path.relative(RAIZ, arquivo)} (rode exportar antes)`);
    const pacote = lerJson(arquivo).textos ?? {};
    const { textos, ref, plurais } = conferir();
    const aceitas = new Set(chavesNecessarias(ref, plurais, alvo.codigo));
    const atual = textos.get(alvo.codigo) ?? new Map();
    const base = alvo.base ? textos.get(alvo.base) ?? new Map() : null;
    const problemas = [];
    let novos = 0;
    let descartados = 0;
    for (const [chave, valor] of Object.entries(pacote)) {
        if (!aceitas.has(chave)) { problemas.push(`${chave}: chave desconhecida`); continue; }
        if (valor === null || valor === undefined || (typeof valor === 'string' && !valor.trim())) continue;
        const original = daReferencia(ref, plurais, chave);
        const m = chave.match(SUFIXO_PLURAL);
        const ehPlural = Boolean(m && plurais.has(m[1]));
        const erroPh = erroDePlaceholder(valor, ehPlural ? ref.get(`${m[1]}_other`) : original, chave, alvo.codigo, ehPlural);
        if (erroPh) { problemas.push(`${chave}: ${erroPh}`); continue; }
        if (base && JSON.stringify(base.get(chave)) === JSON.stringify(valor)) {
            if (atual.delete(chave)) descartados += 1;
            continue;
        }
        if (JSON.stringify(atual.get(chave)) !== JSON.stringify(valor)) novos += 1;
        atual.set(chave, valor);
    }
    if (problemas.length) {
        console.error(`Nada foi gravado. Corrija o pacote:\n  ${problemas.join('\n  ')}`);
        process.exit(1);
    }
    const ordem = new Map([...ref.keys()].map((k, n) => [k, n]));
    gravarJson(arquivoDe(alvo.codigo), montar(atual, ordem));
    fs.rmSync(arquivo);
    console.log(`textos/${alvo.codigo}.json: ${novos} texto(s) novo(s) ou alterado(s)${descartados ? `, ${descartados} igual(is) à base descartado(s)` : ''}. Pacote apagado.`);
}

// ---------- Comandos ----------

function executarConferencia(silencioso) {
    const resultado = conferir();
    escreverPendencias(resultado);
    const { erros, avisos, relatorio } = resultado;
    if (!silencioso || erros.length) {
        for (const { i, faltam, repetidos, pluraisFaltando: pf } of relatorio) {
            const extra = repetidos.length ? `, ${repetidos.length} igual(is) à base` : '';
            const plural = pf.size ? `; plural sem as formas: ${listaDePlurais(pf).replace(/`/g, '')}` : '';
            console.log(`  ${i.codigo.padEnd(6)} ${faltam.length ? `${faltam.length} a traduzir` : 'completo'}${extra}${plural}`);
        }
        for (const a of avisos) console.log(`  aviso: ${a}`);
    }
    if (erros.length) {
        console.error(`\nIdiomas: ${erros.length} erro(s):\n  ${erros.join('\n  ')}`);
        process.exit(1);
    }
    const pendentes = relatorio.reduce((n, r) => n + r.faltam.length, 0);
    console.log(`Idiomas: ${IDIOMAS.length} idioma(s), sem erros${pendentes ? `; ${pendentes} texto(s) a traduzir (src/i18n/textos/PENDENCIAS.md)` : ''}.`);
}

// Formas de plural de cada idioma (cadastrado ou não: serve para preparar um idioma novo) e as que faltam.
function mostrarPlurais(codigos) {
    const { relatorio, plurais } = conferir();
    const lista = codigos.length ? codigos : IDIOMAS.map((i) => i.codigo);
    console.log(`Textos com plural no ${REFERENCIA}: ${[...plurais.keys()].join(', ') || 'nenhum'}`);
    for (const pedido of lista) {
        let canonico;
        try {
            [canonico] = Intl.getCanonicalLocales(pedido);
        } catch {
            throw new Error(`${pedido}: código de idioma inválido`);
        }
        const r = relatorio.find((x) => x.i.codigo === canonico);
        console.log(`\n${canonico}${r ? '' : ' (não cadastrado)'}: ${descreverFormas(canonico)}`);
        if (r) console.log(`  faltam: ${r.pluraisFaltando.size ? listaDePlurais(r.pluraisFaltando).replace(/`/g, '') : 'nada'}`);
        else console.log(`  cada texto com plural precisa de: ${categoriasDe(canonico).join(', ')}`);
    }
}

const [comando, codigo, ...resto] = process.argv.slice(2);
const opcoes = { de: resto.includes('--de') ? resto[resto.indexOf('--de') + 1] : undefined, tudo: resto.includes('--tudo') };

try {
    if (!comando || comando === 'conferir') executarConferencia(false);
    else if (comando === '--build') executarConferencia(true);
    else if (comando === 'novo') {
        const alvo = idioma(codigo);
        if (!alvo) {
            console.error(`Primeiro cadastre ${codigo} em src/i18n/registro.js. Exemplo:\n` +
                `    { codigo: '${codigo}', nome: '…', curto: '${codigo.toUpperCase()}', pais: '${codigo.split('-')[1]}', moeda: 'eur',\n` +
                `      rotas: { ajuda: '…', assunto: '…', secoes: { sobre: '…', recursos: '…', equipe: '…', precos: '…', faq: '…' } } },`);
            process.exit(1);
        }
        if (!fs.existsSync(arquivoDe(alvo.codigo))) gravarJson(arquivoDe(alvo.codigo), {});
        exportar(alvo.codigo, opcoes);
        executarConferencia(true);
    } else if (comando === 'exportar') exportar(codigo, opcoes);
    else if (comando === 'plurais') mostrarPlurais(process.argv.slice(3));
    else if (comando === 'importar') {
        importarPacote(codigo);
        executarConferencia(true);
    } else {
        console.error(`Comando desconhecido: ${comando}. Use: conferir | novo <idioma> | exportar <idioma> | importar <idioma> | plurais [idiomas]`);
        process.exit(1);
    }
} catch (e) {
    console.error(e.message);
    process.exit(1);
}
