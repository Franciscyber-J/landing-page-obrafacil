# Prévia do site novo: a maquete

Escolha do Francis em 22/12/2026, 22h05 (proposta 2), com ajustes: forma arredondada do app, telas da 2.0.6, maquete que nunca
passa por cima de texto e as peças do site de hoje no visual novo. Nada aqui é o site; ver `docs/site/ESTUDO_SITE_NOVO.md`.

| Página | Arquivo |
| --- | --- |
| Início, nos 4 idiomas da prévia | `index.html`, `en.html`, `ar.html`, `ja.html` |
| Central (início e um artigo) | `central*.html`, `artigo*.html` |
| Modelos grátis (lista e um modelo) | `modelos*.html`, `modelo*.html` |
| As duas escolhas em aberto e as peças que continuam | `opcoes.html` |

Tudo sai do gerador, com os textos, preços, idiomas e regras do próprio site (`src/`):

1. Telas: teste `test_visual/site_206` do gestao_obras (branch `prints-site-206`), depois `python3 gerador/telas.py <pasta site_206>`.
   `telas.json` diz que pedaço de cada tela aparece ao lado da maquete.
2. Central: em `gestao_obras/ferramentas/ajuda`, `node bin/publicar.mjs --saida <pasta>`.
3. `MODULOS=<node_modules do site> AJUDA=<pasta do passo 2> FONTES=<pasta @fontsource-variable> sh gerador/ger.sh`
   (a letra vai dentro do CSS só com os caracteres usados: texto novo pede o passo inteiro).

- `cena.js`: a maquete. `?parado` (menos movimento), `?sem3d` (imagens de `reserva/`), `?teste` (sem cookies, para fotografar).
- `estilo.css`: as medidas do app estão no alto (pílula de 52, cabeçalho de 60, cartão 22, campo 14, janela 28, contorno 3:1).
- Fundo do topo e dos quatro campos quase opaco (98%), nunca 100%: sobre o desenho fixo, o navegador corta a faixa errada.
