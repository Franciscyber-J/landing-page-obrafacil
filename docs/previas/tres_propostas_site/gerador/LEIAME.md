# Três propostas para o site do ObraFácil (22/12/2026)

Pedido do Francis (22/12/2026, 20h32): três propostas que não pareçam feitas para uma região. Prévia; nada entra no site.

- Gerar tudo: `node docs/previas/tres_propostas_site/gerador/gerar.mjs [1 2 3]` (textos, preços, telas, contato por país e
  conversa do "antes" vêm do site).
- `comum.mjs`, `base.css`, `base.js`: o que as três dividem. `menu.mjs`: o menu, a conferência por região e a recomendação.
- `p1_*`: a obra em corte em quatro sistemas (SVG). `p2_*`: a maquete (three.js 0.170.0, MIT, só as partes usadas).
  `p3_*`: a linha do tempo (SVG e transform, sem biblioteca).
- `fontes.py <pasta @fontsource-variable>`: fontes dentro do CSS (Sofia Sans, Geologica, Archivo, Noto Sans; SIL OFL). Árabe e
  japonês vão só com as letras usadas: texto novo pede rodar de novo.
- Endereço de teste: `?teste` (sem ajuste de qualidade), `?sem3d` (imagens de `proposta_2/reserva/`), `?parado`.
- Cuidado da maquete: a barra do topo é 98,5% opaca de propósito. Opaca por inteiro, o Chromium cortou a faixa de baixo do canvas.
- `gerador/` não precisa ser publicado.
