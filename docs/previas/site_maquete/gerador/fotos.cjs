// Grava as imagens prontas da maquete em ../reserva, claras e escuras, com transparência:
//   MODULOS=<node_modules com playwright, three e sharp> node fotos.cjs [nome ...]
const fs = require('node:fs'); const path = require('node:path');
const M = process.env.MODULOS; const { chromium } = require(path.join(M, 'playwright'));
const TRES = process.env.TRES; // três.js inteiro num arquivo (window.THREE)
const TAM = { abre: [1100, 885], camadas: [900, 1148], etapas: [600, 484], dia: [600, 542], conferir: [600, 400], contas: [600, 480], equipe: [600, 524], plano: [660, 460], lote: [900, 682], pequeno: [660, 460], varios: [660, 460], g0: [560, 380], g1: [560, 380], g2: [560, 380], g3: [560, 380] };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('ERRO', e.message));
  await p.setContent('<html><body></body></html>'); await p.evaluate(() => { window.EM_FOTOS = true; window.Base = { $: (s, x) => [...(x || document).querySelectorAll(s)], parado: false }; });
  for (const a of [TRES, path.join(__dirname, 'cena.js'), path.join(__dirname, 'fotos.js')]) await p.addScriptTag({ content: fs.readFileSync(a, 'utf8') });
  const quais = process.argv.slice(2);
  for (const [n, [w, h]] of Object.entries(TAM)) { if (quais.length && !quais.includes(n)) continue;
    for (const [t, s] of [['light', 'claro'], ['dark', 'escuro']]) { const u = await p.evaluate(([n, w, h, t]) => { document.documentElement.setAttribute('data-theme', t); return window.foto(n, w, h, 2); }, [n, w, h, t]);
      const png = path.join(process.env.SAIDA, `${n}_${s}.png`); fs.writeFileSync(png, Buffer.from(u.split(',')[1], 'base64')); console.log(n, s); } }
  await b.close();
})();
