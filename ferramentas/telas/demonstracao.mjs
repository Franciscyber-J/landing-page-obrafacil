#!/usr/bin/env node
// Os dados da obra de demonstração em cada idioma, para a planilha que vira obra e a conversa da IA dizerem os mesmos nomes, datas e
// valores das telas do app ao lado.
//
//   node ferramentas/telas/demonstracao.mjs --gestao <pasta do gestao_obras> --dia 2026-12-27 [idioma ...]
//
// --dia: o dia em que as telas (ia_*) foram desenhadas. As datas da demonstração andam com o dia: trocou as telas, rode de novo com
// o dia delas (telas_da_ia.py chama esta ferramenta quando recebe --dia).
// Tudo sai de lá: a obra (ferramentas/prints/src/dados.mjs e semear.mjs, os mesmos que as telas leem) e o jeito do app de escrever
// data, dinheiro e porcentagem em cada idioma (functions/src/formatos.ts, letra por letra igual ao app).
// Grava src/demonstracao/<idioma>.json. Não mexe no gestao_obras nem lê banco nenhum. Precisa do Node 22.18 ou mais novo.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';

// As telas são desenhadas com o relógio do Brasil.
process.env.TZ = 'America/Sao_Paulo';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const opcoes = process.argv.slice(2);
const tirar = (nome) => {
    const i = opcoes.indexOf(nome);
    return i < 0 ? null : opcoes.splice(i, 2)[1];
};
const gestao = tirar('--gestao');
const dia = tirar('--dia');
if (!gestao || !/^\d{4}-\d{2}-\d{2}$/.test(dia ?? '')) {
    console.error('Uso: node ferramentas/telas/demonstracao.mjs --gestao <pasta do gestao_obras> --dia AAAA-MM-DD [idioma ...]');
    process.exit(1);
}

// O semear.mjs lê os textos do servidor com o TypeScript da pasta functions; sem ele instalado lá, vale o da functions-ia.
const semTypescript = (pasta) => {
    try {
        createRequire(path.join(gestao, pasta, 'package.json')).resolve('typescript');
        return false;
    } catch {
        return true;
    }
};
if (semTypescript('functions') && !process.env.NODE_PATH) {
    if (semTypescript('functions-ia')) throw new Error('Rode "npm ci" em functions ou functions-ia do gestao_obras.');
    const { spawnSync } = await import('node:child_process');
    const r = spawnSync(process.execPath, process.argv.slice(1), {
        stdio: 'inherit', env: { ...process.env, NODE_PATH: path.join(gestao, 'functions-ia', 'node_modules') },
    });
    process.exit(r.status ?? 1);
}

const doGestao = (arquivo) => import(pathToFileURL(path.join(gestao, arquivo)).href);
const { IDIOMAS } = await import(pathToFileURL(path.join(RAIZ, 'src/i18n/idiomas.js')).href);
const { CONJUNTOS } = await doGestao('ferramentas/prints/src/dados.mjs');
const { montarIdioma, obraIdDe } = await doGestao('ferramentas/prints/src/semear.mjs');
const formatos = await doGestao('functions/src/formatos.ts');
const { dataCurta, formatarDinheiro, formatarNumero, formatarPercentual } = formatos.default ?? formatos;

const pedidos = opcoes.length ? opcoes : IDIOMAS.map((i) => i.codigo);
const [ano, mes, d] = dia.split('-').map(Number);

function dadosDoIdioma(idioma) {
    const { docs } = montarIdioma(idioma, { agora: new Date(ano, mes - 1, d, 10) });
    const banco = new Map(docs);
    const raiz = `obras/${obraIdDe(idioma, 'principal')}`;
    const obra = banco.get(raiz);
    const lancamento = (n) => banco.get(`${raiz}/financeiro/demo-lanc-${n}`);
    const conta = (n) => banco.get(`${raiz}/financeiro/demo-conta-${n}`);
    const { moeda } = obra;
    const dinheiro = (v) => formatarDinheiro(idioma, v, moeda);
    // Na planilha o valor vai sem o símbolo (ele está no nome da coluna), com as casas que o app mostra naquela moeda.
    const casas = /\d/.test(dinheiro(1)) ? (dinheiro(1.11).match(/\d/g).length - 1) : 2;
    const valor = (v) => formatarNumero(idioma, v, { casasMinimas: casas, casasMaximas: casas });
    const data = (v) => dataCurta(idioma, v);
    const resumo = banco.get(`${raiz}/resumo_financeiro/consolidado`);
    const [recebido, pago] = [resumo.total_entradas.valor, resumo.total_saidas.valor];
    const [mao, andaime, medicao] = [1, 2, 3].map((n) => conta(n));
    const aPagar = mao.valor.valor + andaime.valor.valor;
    const [mestre, funcao] = CONJUNTOS[idioma].colaboradores[0];
    return {
        dia,
        // O que a planilha mostra (as células que começam com "=" em src/trazer.js).
        planilha: {
            obra: obra.nome,
            cliente: obra.cliente,
            rua: obra.endereco,
            contrato: valor(obra.valor_contrato.valor),
            comecou: data(obra.data_inicio),
            entrega: data(obra.data_entrega),
            mestre,
            funcao,
            etapas: obra.etapas.map((e) => ({
                nome: e.nome, inicio: data(e.data_inicio), fim: data(e.data_fim), pronto: formatarPercentual(idioma, e.concluido.valor), valor: valor(e.valor_orcado.valor),
            })),
            // Na ordem da planilha: a alvenaria, o aço e o concreto.
            gastos: [4, 3, 2].map((n) => ({ dia: data(lancamento(n).data), valor: valor(lancamento(n).valor.valor) })),
            contas: [mao, andaime, medicao].map((c) => ({ dia: data(c.data), valor: valor(c.valor.valor) })),
            recebido: valor(recebido),
            pago: valor(pago),
            aPagar: valor(aPagar),
            sobra: valor(recebido - pago - aPagar + medicao.valor.valor),
        },
        // O que a conversa da IA diz (ia.demo.cenas.contas.resposta).
        contas: { total: dinheiro(aPagar), mao: dinheiro(mao.valor.valor), andaime: dinheiro(andaime.valor.valor) },
    };
}

const saida = path.join(RAIZ, 'src', 'demonstracao');
fs.mkdirSync(saida, { recursive: true });
const prontos = pedidos.map((idioma) => {
    if (!CONJUNTOS[idioma]) throw new Error(`${idioma}: sem obra de demonstração no gestao_obras`);
    return [idioma, dadosDoIdioma(idioma)];
});
for (const [idioma, dados] of prontos) fs.writeFileSync(path.join(saida, `${idioma}.json`), `${JSON.stringify(dados, null, 1)}\n`);
console.log(`${prontos.length} idioma(s), com as datas de ${dia}: src/demonstracao/`);
