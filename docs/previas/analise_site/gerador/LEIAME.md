# Análise do site e proposta de desenho (22/12/2026)

Prévia para o Francis avaliar. Nada daqui entra no site (não faz parte do build).

- `node docs/previas/analise_site/gerador/gerar.mjs`: a proposta (`proposta/`), com os textos de `src/i18n/textos`, os preços
  de `src/i18n/pricing.js`, as telas de `public/telas` e a conversa do "antes" tirada do site (`conversa.json`).
- `node docs/previas/analise_site/gerador/analise.mjs`: a página da análise (`index.html`).
- `desenho.mjs`: a casa em corte, o lote e as pessoas, em SVG por código.
- As fontes ficam em `gerador/fontes` (Sofia Sans, Bricolage Grotesque e Noto Sans Arabic, licença SIL OFL) e vão dentro do CSS.
- `gerador/` não precisa ser publicado.
