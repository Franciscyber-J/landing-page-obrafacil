# Prévia do site novo: a maquete

Escolha do Francis em 22/12/2026, 22h05 (proposta 2), ajustada em 23/12/2026 com o que ele viu no iPhone: maquete dentro do
fluxo da página, tela inteira do app em aparelhos de verdade, Portal do Cliente com as respostas da conversa, papéis com
janela, planos no mensal e de lado no celular, uma grade só. Nada aqui é o site; ver `docs/site/ESTUDO_SITE_NOVO.md`.

| Página | Arquivo |
| --- | --- |
| Início, nos 4 idiomas da prévia | `index.html`, `en.html`, `ar.html`, `ja.html` |
| Central (início e um artigo) | `central*.html`, `artigo*.html` |
| Modelos grátis (lista e um modelo) | `modelos*.html`, `modelo*.html` |
| Os três aparelhos e as peças que continuam | `opcoes.html` |

Tudo sai do gerador, com os textos, preços, idiomas e regras do próprio site (`src/`):

1. Telas: teste `test_visual/site_206` do gestao_obras (branch `telas-site-29`), depois `python3 gerador/telas.py <pasta site_206>`.
   `telas.json` diz em quais telas há foto atrás da barra de status (hora e ícones em branco).
2. Central: em `gestao_obras/ferramentas/ajuda`, `node bin/publicar.mjs --saida <pasta>`.
3. `MODULOS=<node_modules do site> AJUDA=<pasta do passo 2> FONTES=<pasta @fontsource-variable> sh gerador/ger.sh`
   (a letra vai dentro do CSS só com os caracteres usados: texto novo pede o passo inteiro).

4. Mudou a maquete: `three.min.js` sai do pacote `three` só com o que `cena.js` usa (esbuild, `export { ... } from 'three'`,
   formato iife, nome `THREE`), e as imagens prontas de `reserva/` saem de `gerador/fotos.cjs` (a mesma cena e a mesma luz).

- `cena.js`: a maquete. Cada lugar vivo (`.palco.vivo`: abertura, entrada dos recursos e as que
  giram, `.gira`) tem a própria tela no fluxo da
  página: quem move o desenho na rolagem é o navegador, e o script só desenha o que é de dentro. O tamanho é medido uma vez
  por largura; a barra do navegador, que muda a altura, não mexe em nada. Os papéis são imagem.
  `?parado` (menos movimento) e `?sem3d` mostram as imagens de `reserva/`.
- As que giram (`GIRO`: recursos, planos e a do fim) dão uma volta com a rolagem. `EST` guarda o ângulo de leitura e o quadro em
  que a maquete cabe inteira em qualquer ângulo: mudou a cena, `node gerador/fotos.cjs limites` dá os números novos.
  `node gerador/fotos.cjs volta <nome>` grava oito ângulos; `volta fim .1 .3 .5` grava pontos da montagem.
- `fotos.js`: os estados que só existem como imagem (papéis e o lote da página que não existe).
- `inicio.css`: aparelhos, abertura, cliente, recursos, papéis, planos, rodapé e larguras. `estilo.css`: base e páginas de
  leitura, com as medidas do app no alto e a grade (`--margem`, `--vao`, `--sec`, `--cab`): uma margem só, doze colunas,
  a segunda metade sempre na coluna 7.
- `textos_novos.json`: os textos que o site ainda não tem, nos 29 idiomas. Na troca entram em `src/i18n/textos`.
- `?semcookies` abre sem o aviso. Na barra da prévia, "Ver como" mostra o iPhone, o Android e o computador.
