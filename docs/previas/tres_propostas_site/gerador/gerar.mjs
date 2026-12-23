// Gera tudo. Uso, na raiz do site: node docs/previas/tres_propostas_site/gerador/gerar.mjs [1 2 3]
import { gravarBase } from './comum.mjs'; import fs from 'node:fs';
gravarBase(); const quais = process.argv.slice(2).length ? process.argv.slice(2) : ['1', '2', '3'];
for (const n of quais) if (fs.existsSync(new URL(`./p${n}.mjs`, import.meta.url))) await import(`./p${n}.mjs`);
await import('./menu.mjs');
