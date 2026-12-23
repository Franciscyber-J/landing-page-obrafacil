// Imagem de compartilhamento (a que aparece quando alguém manda o link no WhatsApp, no Facebook, no LinkedIn...): uma por
// idioma, 1200 x 630, com o logotipo, a maquete e a tela de verdade do app naquele idioma. Nenhuma frase na arte: o título e
// a descrição já vão no texto do link.
//
//   node ferramentas/compartilhar/gerar.mjs [idioma ...]   → public/compartilhar/<idioma>.jpg
//
// Rodar de novo quando as telas (public/telas) ou a maquete mudarem. Usa o Chromium do Playwright (já é do projeto).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { IDIOMAS } from '../../src/i18n/registro.js';
import { ALTURA_DO_CARTAO, LARGURA_DO_CARTAO } from '../../src/seo/imagemDoLink.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SAIDA = path.join(RAIZ, 'public', 'compartilhar');
const uri = (arquivo) => `data:image/webp;base64,${fs.readFileSync(path.join(RAIZ, 'public', arquivo)).toString('base64')}`;

const cartao = (codigo) => `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:${LARGURA_DO_CARTAO}px;height:${ALTURA_DO_CARTAO}px;overflow:hidden;position:relative;background:#ececeb}
.logo{position:absolute;left:72px;top:64px;width:330px}
.maquete{position:absolute;left:36px;bottom:-22px;width:640px}
.celular{position:absolute;top:56px;padding:9px;background:#090b0e;border-radius:44px;
  box-shadow:inset 0 0 0 1.5px #5d646d,inset 0 0 0 3px #a9b0b8,inset 0 0 0 4px #30353b,0 26px 40px -22px rgba(9,22,38,.55)}
.celular img{display:block;width:282px;border-radius:35px}
.a{left:856px;top:48px}
.b{left:600px;top:196px}
</style>
<img class="logo" src="${uri('logo-obrafacil.webp')}">
<img class="maquete" src="${uri('maquete/abre_claro.webp')}">
<div class="celular b"><img src="${uri(`telas/${codigo}/etapas_claro.webp`)}"></div>
<div class="celular a"><img src="${uri(`telas/${codigo}/rdo_dia_claro.webp`)}"></div>`;

const navegador = await chromium.launch();
const pagina = await (await navegador.newContext({ viewport: { width: LARGURA_DO_CARTAO, height: ALTURA_DO_CARTAO } })).newPage();
fs.mkdirSync(SAIDA, { recursive: true });
const pedidos = process.argv.slice(2);
for (const codigo of pedidos.length ? pedidos : IDIOMAS.map((i) => i.codigo)) {
    await pagina.setContent(cartao(codigo));
    await pagina.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    await pagina.screenshot({ path: path.join(SAIDA, `${codigo}.jpg`), type: 'jpeg', quality: 84 });
    console.log(codigo, Math.round(fs.statSync(path.join(SAIDA, `${codigo}.jpg`)).size / 1024), 'KB');
}
await navegador.close();
