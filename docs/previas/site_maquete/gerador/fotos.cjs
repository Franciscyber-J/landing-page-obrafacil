// Grava as imagens prontas da maquete em ../reserva, claras e escuras, com transparência:
//   MODULOS=<node_modules com playwright, three e sharp> node fotos.cjs [nome ...]
const fs = require('node:fs'); const path = require('node:path');
const M = process.env.MODULOS; const { chromium } = require(path.join(M, 'playwright'));
const TRES = process.env.TRES; // três.js inteiro num arquivo (window.THREE)
const TAM = { abre: [1100, 885], camadas: [900, 1148], etapas: [600, 552], dia: [600, 552], conferir: [600, 552], contas: [600, 552], equipe: [600, 552], plano: [660, 460], lote: [900, 682], fim: [900, 800], pequeno: [660, 460], varios: [660, 460], g0: [560, 380], g1: [560, 380], g2: [560, 380], g3: [560, 380] };
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('ERRO', e.message));
  await p.setContent('<html><body></body></html>'); await p.evaluate(() => { window.EM_FOTOS = true; window.Base = { $: (s, x) => [...(x || document).querySelectorAll(s)], parado: false }; });
  for (const a of [TRES, path.join(__dirname, 'cena.js'), path.join(__dirname, 'fotos.js')]) await p.addScriptTag({ content: fs.readFileSync(a, 'utf8') });
  const quais = process.argv.slice(2);
  // node fotos.cjs limites: o quadro que cada maquete que gira precisa (alt, lar e cy do EST da cena.js).
  if (quais[0] === 'limites') { for (const n of ['etapas', 'dia', 'conferir', 'contas', 'equipe', 'pequeno', 'plano', 'varios', 'fim']) console.log(n, JSON.stringify(await p.evaluate((n) => window.limites(n), n))); await b.close(); return; }
  // node fotos.cjs volta <nome> [p ...]: oito ângulos da volta (ou os pontos p da montagem do fim), claros.
  if (quais[0] === 'volta') { const [, n, ...ps] = quais; const [w, h] = TAM[n]; for (const [i, x] of (ps.length ? ps : [0, 45, 90, 135, 180, 225, 270, 315]).entries()) {
    const u = await p.evaluate(([n, w, h, x, ponto]) => { document.documentElement.setAttribute('data-theme', 'light'); return ponto ? window.foto(n, w, h, 1, window.Maquete.volta(x), x) : window.foto(n, w, h, 1, x); }, [n, w, h, +x, ps.length > 0]);
    fs.writeFileSync(path.join(process.env.SAIDA, `volta_${n}_${i}.png`), Buffer.from(u.split(',')[1], 'base64')); } await b.close(); return; }
  for (const [n, [w, h]] of Object.entries(TAM)) { if (quais.length && !quais.includes(n)) continue;
    for (const [t, s] of [['light', 'claro'], ['dark', 'escuro']]) { const u = await p.evaluate(([n, w, h, t]) => { document.documentElement.setAttribute('data-theme', t); return window.foto(n, w, h, 2); }, [n, w, h, t]);
      const png = path.join(process.env.SAIDA, `${n}_${s}.png`); fs.writeFileSync(png, Buffer.from(u.split(',')[1], 'base64')); console.log(n, s); } }
  await b.close();
})();
