#!/usr/bin/env node
// Confere o site no ar contra o pacote por uma amostra: baixa (só leitura) até 120 arquivos espalhados pelo zip, um por vez e com
// intervalo, e compara o conteúdo. Para no primeiro sinal de que a Hostinger está limitando o site (ritmo.mjs, 30/12/2026).
// O pacote inteiro é conferido antes, sem abrir o site, pelo tamanho de cada arquivo na área de arquivos da Hostinger: foi o envio
// de 19/12/2026 que deixou 7 páginas em branco no servidor (resposta 200 com 0 letras) sem acusar.
//
//   node ferramentas/pacote/no-ar.mjs <site_obrafacil_....zip> [1_arquivos | 2_paginas] [pasta para os que faltam]
//
//   sem etapa    confere as duas (depois da troca)
//   1_arquivos   só os scripts, telas, imagens e PDFs (entre a primeira e a segunda etapa do envio)
//   com a pasta  grava nela, prontos para enviar de novo, só os arquivos que não chegaram ou chegaram diferentes
//
// O .htaccess de cada pasta não dá para baixar (o servidor não entrega): quem confere o efeito dele é o hospedagem/verificar.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { SITE } from '../../src/seo/paginas.js';
import { enderecoDoArquivo } from '../paginas/conferir.mjs';
import { etapaDe } from './etapas.mjs';
import { dentroDoProjeto, lerDoZip } from './pacote.mjs';
import { AMOSTRA, amostra, criarRitmo, eLimite } from './ritmo.mjs';

const codigo = (dados) => createHash('sha256').update(dados).digest('hex');

// Endereço em que o servidor entrega o arquivo do pacote. Nulo: não tem endereço próprio (.htaccess, a raiz, que leva ao idioma).
export function enderecoNoServidor(nome) {
    if (/(^|\/)\.htaccess$/.test(nome) || nome === 'index.html') return null;
    const naoExiste = /^404\/([a-z]{2}-[a-z]{2})\.html$/.exec(nome);
    if (naoExiste) return `${SITE}/${naoExiste[1]}/conferencia-de-endereco-que-nao-existe`;
    if (nome.endsWith('.html')) return enderecoDoArquivo(nome.split('/').join(path.sep));
    return `${SITE}/${nome.split('/').map(encodeURIComponent).join('/')}`;
}

// A Hostinger entrega os PNG e JPG recomprimidos (outro tamanho, a mesma imagem): neles vale a assinatura do formato e um
// tamanho que não seja o de um arquivo cortado.
const ASSINATURAS = [[0x89, 0x50, 0x4e, 0x47], [0xff, 0xd8, 0xff], [0x52, 0x49, 0x46, 0x46]];
export function imagemRecomprimida(nome, dados, tamanho) {
    return /\.(png|jpe?g)$/i.test(nome) && dados.length > tamanho * 0.2 && ASSINATURAS.some((a) => a.every((b, i) => dados[i] === b));
}

// As páginas que entram sempre na amostra: a inicial de cada idioma e as duas páginas novas do pt-BR.
const SEMPRE = /^([a-z]{2}-[a-z]{2}\/index|pt-br\/ia-para-obra|pt-br\/importar-planilha-de-obra)\.html$/;

async function baixar(url, vez) {
    for (let tentativa = 1; ; tentativa++) {
        await vez();
        try {
            const r = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'conferencia-do-site' } });
            const dados = Buffer.from(await r.arrayBuffer());
            if (r.status >= 500 && tentativa < 3) throw new Error(`resposta ${r.status}`);
            return { status: r.status, dados };
        } catch (erro) {
            if (tentativa >= 3) return { status: erro.message, dados: Buffer.alloc(0) };
        }
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const [zip, ...resto] = process.argv.slice(2);
    if (!zip) throw new Error('Uso: node ferramentas/pacote/no-ar.mjs <zip> [1_arquivos|2_paginas] [pasta para os que faltam]');
    const etapa = resto.find((x) => /^[12]_/.test(x)) ?? null;
    const saida = resto.find((x) => !/^[12]_/.test(x)) ?? null;
    if (saida && dentroDoProjeto(path.resolve(saida))) throw new Error('A pasta dos que faltam tem de ficar fora do projeto.');
    const fila = [];
    lerDoZip(zip, (nome, dados) => {
        const url = enderecoNoServidor(nome);
        const dela = etapaDe(nome);
        if (url && dela && (!etapa || etapa === dela)) fila.push({ nome, url, tamanho: dados.length, codigo: codigo(dados) });
    });
    const escolhidos = amostra(fila, AMOSTRA, (a) => SEMPRE.test(a.nome));
    const total = escolhidos.length;
    const errados = []; let recomprimidas = 0;
    const vez = criarRitmo();
    for (const a of escolhidos) {
        const { status, dados } = await baixar(a.url, vez);
        if (eLimite(status, a.nome.endsWith('.html') ? dados.toString('utf8') : '')) {
            console.error(`PAROU: a Hostinger está limitando o site (HTTP ${status} em ${a.nome}). Nada mais foi pedido; espere o limite sair antes de conferir de novo.`);
            process.exit(3);
        }
        const certo = a.nome.startsWith('404/') ? 404 : 200;
        if (status === certo && codigo(dados) !== a.codigo && imagemRecomprimida(a.nome, dados, a.tamanho)) recomprimidas++;
        else if (status !== certo || codigo(dados) !== a.codigo) errados.push({ ...a, porque: `HTTP ${status}, ${dados.length} de ${a.tamanho} bytes` });
    }
    for (const e of errados.slice(0, 60)) console.error(`  ${e.nome}: ${e.porque}`);
    if (saida && errados.length) {
        const nomes = new Set(errados.map((e) => e.nome));
        lerDoZip(zip, (nome, dados) => {
            if (!nomes.has(nome)) return;
            const destino = path.join(saida, ...nome.split('/'));
            if (!path.resolve(destino).startsWith(path.resolve(saida) + path.sep)) throw new Error(`nome fora da pasta: ${nome}`);
            fs.mkdirSync(path.dirname(destino), { recursive: true });
            fs.writeFileSync(destino, dados);
        });
        console.log(`Gravados para enviar de novo: ${errados.length} arquivo(s) em ${saida}`);
    }
    console.log(errados.length ? `ERRO: ${errados.length} de ${total} arquivo(s) da amostra diferentes do pacote.` : `No ar igual ao pacote: ${total} arquivo(s) conferidos de ${fila.length}, por amostra (${recomprimidas} imagem(ns) recomprimida(s) pelo servidor).`);
    process.exitCode = errados.length ? 1 : 0;
}
