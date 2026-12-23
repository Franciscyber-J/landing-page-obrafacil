#!/usr/bin/env node
// Separa o pacote do site nas duas etapas de envio à Hostinger, para ninguém abrir uma página nova antes de os arquivos dela
// estarem no servidor (nem uma página velha com arquivo faltando: nada é apagado no envio).
//
//   node ferramentas/pacote/etapas.mjs <site_obrafacil_....zip> <pasta de saída, fora do projeto>
//
//   1_arquivos  scripts, estilos, letras, telas, imagens, PDFs e dados: só somam, ninguém os pede ainda
//   2_paginas   as páginas de cada idioma (com o .htaccess de cada pasta), 404, /black, sitemaps, robots.txt e llms.txt
//
// Ficam de fora /tema.js e /tag-google.js da raiz: as páginas novas pedem os de assets/ (com o código do conteúdo no nome), e
// os da raiz continuam iguais para as páginas antigas, que assim podem voltar inteiras. O .htaccess da raiz nunca vai no
// zip. Antes de terminar, confere que todo arquivo pedido pelas páginas está na primeira etapa.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { dentroDoProjeto, lerDoZip } from './pacote.mjs';

const DAS_PAGINAS = /^(?:[a-z]{2}-[a-z]{2}\/|404\/|black\/|index\.html$|sitemap[^/]*\.xml$|robots\.txt$|llms\.txt$)/;
const FORA = new Set(['tema.js', 'tag-google.js', '.htaccess']);

export function etapaDe(nome) {
    if (FORA.has(nome)) return null;
    return DAS_PAGINAS.test(nome) ? '2_paginas' : '1_arquivos';
}

// Arquivos do próprio site que uma página pede ao abrir (src, href de estilo e ícone, prévia do link).
export function pedidosDaPagina(html) {
    return [...html.matchAll(/(?:src|href|content)="(?:https:\/\/appobrafacil\.expertbr\.com)?\/([^"?#]+\.(?:js|css|webp|png|jpg|svg|ico|woff2|pdf))"/g)].map((m) => decodeURIComponent(m[1]).normalize('NFC'));
}

export function separar(zip, saida) {
    const nomes = new Set();
    const pedidos = new Map();
    const contas = { '1_arquivos': 0, '2_paginas': 0, fora: 0 };
    lerDoZip(zip, (nome, dados) => {
        nomes.add(nome.normalize('NFC'));
        const etapa = etapaDe(nome);
        contas[etapa ?? 'fora'] += 1;
        if (!etapa) return;
        const destino = path.join(saida, etapa, ...nome.split('/'));
        if (!path.resolve(destino).startsWith(path.resolve(saida) + path.sep)) throw new Error(`nome fora da pasta: ${nome}`);
        fs.mkdirSync(path.dirname(destino), { recursive: true });
        fs.writeFileSync(destino, dados);
        if (nome.endsWith('.html')) for (const p of pedidosDaPagina(dados.toString('utf8'))) if (!pedidos.has(p)) pedidos.set(p, nome);
    });
    // O instalador do Windows é enviado à parte e já está no servidor.
    const faltam = [...pedidos].filter(([p]) => !p.startsWith('download/') && (!nomes.has(p) || etapaDe(p) !== '1_arquivos'));
    return { contas, faltam };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const [zip, saida] = process.argv.slice(2);
    if (!zip || !saida) throw new Error('Uso: node ferramentas/pacote/etapas.mjs <zip> <pasta de saída>');
    if (dentroDoProjeto(path.resolve(saida))) throw new Error('A pasta de saída tem de ficar fora do projeto.');
    for (const e of ['1_arquivos', '2_paginas']) if (fs.existsSync(path.join(saida, e))) throw new Error(`${path.join(saida, e)} já existe: use uma pasta nova`);
    const { contas, faltam } = separar(zip, saida);
    for (const [pedido, pagina] of faltam.slice(0, 20)) console.error(`  ${pagina} pede /${pedido}, que não vai na primeira etapa`);
    console.log(`1_arquivos: ${contas['1_arquivos']}; 2_paginas: ${contas['2_paginas']}; ficam de fora: ${contas.fora}.`);
    console.log(faltam.length ? `ERRO: ${faltam.length} arquivo(s) pedido(s) e não encontrado(s). Não publique.` : 'Etapas prontas: tudo o que as páginas pedem está na primeira.');
    process.exitCode = faltam.length ? 1 : 0;
}
