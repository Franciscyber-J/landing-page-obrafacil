---
name: ObraFácil — site
description: A maquete. Papel claro ou noite azul, a maquete branca de um prédio, contornos em vez de fundo cheio, a forma arredondada do app e as telas de verdade em aparelhos inteiros.
colors:
  papel: "#ececeb"
  janela: "#f7f8f8"
  tinta: "#10263d"
  tinta2: "#4b5865"
  contorno: "#7b8792"
  fio: "#aeb7bf"
  laranja: "#e8811f"
  laranja-texto: "#974704"
typography:
  titulo-secao:
    fontFamily: "Geologica Variable, system-ui, sans-serif"
    fontSize: "clamp(2.3rem, 5vw, 4.6rem)"
    fontWeight: 300
    lineHeight: 1.04
    letterSpacing: "-0.038em"
  corpo:
    fontFamily: "Geologica Variable, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 360
    lineHeight: 1.6
rounded:
  p: "14px"
  m: "22px"
  g: "28px"
  pilula: "999px"
spacing:
  largura: "1312px"
  margem: "20px / 40px / 64px"
  vao: "16px / 24px / 32px"
  secao: "80px / 112px / 144px"
components:
  acao:
    border: "2.5px solid {colors.laranja}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pilula}"
    height: "54px"
---

# ObraFácil — sistema visual do site

Fonte normativa dos valores: `src/styles/design-tokens.css` (os números acima são os do tema claro). Este arquivo explica como
usar. Produto: `PRODUCT.md`. Escolha do Francis em 22/12/2026 ("A maquete"), ajustada em 23/12/2026. Substitui "Obra de dia /
Obra de noite" (luzes, vidro e botão laranja cheio), que continua só no site da ExpertBR (`sites/expertbr/src/base`).

## A ideia

O site é a mesa do escritório de obra: papel, uma maquete branca e o app de verdade ao lado. A maquete sobe na abertura e se
abre em camadas; quando chega "Tudo o que a obra pede", ela sai de cena e a tela inteira do app passa a ser a protagonista.

## Cores

- Poucas: o azul-marinho do texto (`--tinta`), o cinza do texto de apoio (`--tinta2`) e o papel. No escuro, a noite azul.
- **Contorno em vez de fundo cheio** (gosto do Francis). O laranja do logotipo aparece só em contorno, traço, sublinhado e texto
  pequeno (`--laranja-texto`). Nunca botão, cartão ou faixa de laranja cheio.
- Contorno de controle com contraste 3:1 (`--contorno`); divisão entre partes mais leve (`--fio`); texto 4,5:1 no mínimo.

## Letra

- Uma família só, a Geologica (pesos 300 a 600), servida pelo próprio site: latim, vietnamita, cirílico e grego. As outras
  escritas usam a Noto Sans da escrita (`src/fontes`), com os títulos sem aperto entre letras e com mais altura de linha.
- Título grande e leve (300 a 420); rótulo e botão 540 a 600. Sem caixa alta.

## Grade

- Uma só para a página inteira: a mesma margem dos dois lados (20, 40 ou 64), doze colunas com o mesmo vão e, em toda parte
  dividida em duas, a segunda metade começa na coluna 7. Barra do topo, seções e rodapé começam e terminam na mesma linha.
- Página sem moldura não tem recuo próprio: cabeça de Modelos, Conta, Termos e `/black` alinhada com a barra do topo.
- Desvios de propósito: a fila dos planos no celular vai até a borda da tela (mostra que há mais para o lado); o conteúdo da
  barra do topo fica recuado dentro da pílula; a laje dos papéis passa da largura do texto.
- No celular o rodapé tem duas colunas simétricas. 360 px sem rolagem para o lado.
- Direita para a esquerda (árabe, hebraico): só lados lógicos no CSS; o que não tem versão lógica usa `--sentido`, `--inicio` e
  `--fim`. Lado físico de propósito leva o comentário "lado físico" (hoje, os aparelhos). Setas com a classe `.seta`. O
  `npm test` acusa lado fixo novo (`src/direcao-css.test.js`).

## Forma

As medidas do app 2.0.6: botão em pílula, barra do topo em pílula de 60, cartão 22, campo 14, janela 28.

## Peças

- Ações: `.acao` (contorno laranja, uma por parte), `.acao-contorno` (contorno neutro), `.elo` (link sublinhado). Ao passar o
  mouse ou tocar, um véu laranja sobe por dentro.
- **Aparelhos** (`src/components/aparelho`): celular e notebook desenhados em CSS, com as telas inteiras do app no idioma e no tema
  da página. Quem abre no iPhone, iPad ou Mac vê a pílula da câmera; os outros, o furo (`data-moldura`, `public/tema.js`, a mesma
  regra de `src/ajuda/moldura.js`). O notebook aparece a partir de 1024 px, pelo CSS.
- **Maquete** (`src/components/maquete`): viva em 3D na página inicial, sempre dentro do fluxo da página, sobre a imagem pronta
  (`public/maquete`). A abertura se monta; as camadas se separam; as pequenas (recursos e planos) giram com a rolagem; a do fim
  gira e vai do lote vazio à obra pronta. Nos papéis e nas outras páginas é só imagem. A maquete é acabada dos quatro lados e no
  telhado, e não tem texto, bandeira nem traço de um país.
- Conversa do "antes" (`ConversaSimulada.jsx`): o aplicativo de mensagens do país do idioma
  (`src/i18n/aplicativoDeMensagens.js`). Ao lado, o Portal do Cliente responde às mesmas perguntas.
- Papéis: figura neutra de maquete com luz fixa sobre a laje; o botão abre a tela daquele papel numa janela (Esc, fechar, foco).
- Preços: mensal ao abrir, "Mais escolhido" no PRO; no celular, uma fila com setas e pontos.
- Comparação dos planos (`Comparacao.jsx`, `docs/COMPARACAO_PLANOS.md`): só as linhas em que os planos diferem, fios em vez de
  caixas, o repetido em cinza e o traço laranja no plano que o ajudante apontou. No celular, dois planos frente a frente. O alto
  do quadro acompanha a leitura, e o espaço de cima dele é o da barra do topo.
- Página da IA (`src/components/ia`): a conversa de um lado, o celular do outro e o **fio laranja** que liga a resposta ao lugar do
  app em que o resultado aparece. A conversa é desenho nosso (pedido em contorno, resposta em texto), sem imitar outro produto
  nem usar logotipo de terceiros. Passa uma vez pelas três cenas e para; tem botão de pausa.
- Traga o arquivo da obra (`src/components/trazer`): o celular pousa em cima da planilha e, onde a leitura laranja passa, a planilha vira a
  tela do app, com cada linha na mesma altura. Começa com a planilha bem à vista, e os três passos
  acendem no tempo dela (`docs/TRAZER.md`).
- Central de Ajuda, Modelos, Termos, Conta e `/black`: o mesmo papel, cartões de contorno, ícone em quadrado arredondado de contorno.

## Movimento

- Uma regra só: `COM_MOVIMENTO` (`src/movimento.js`). Com "menos movimento", sem WebGL ou sem JavaScript, a página fica parada e
  completa com as imagens prontas.
- **Nada muda de lugar ao rolar.** O script só desenha dentro do espaço que a maquete já ocupa; o tamanho é medido uma vez por
  largura de tela (a barra do Safari do iPhone que encolhe não refaz nada). Nenhum elemento `position: fixed` nem `sticky` leva
  a maquete. Foi a causa da tremida que o Francis viu no iPhone em 23/12/2026.
- **O giro** (pedido do Francis, 23/12/2026) é função só da posição da rolagem: uma volta inteira enquanto o lugar cruza a tela, mais
  devagar perto do meio, onde a maquete está no ângulo de leitura. Um amortecimento de 80 ms tira o tranco do dedo; descer e
  subir passam pelos mesmos ângulos. Só o que está à vista é desenhado. O quadro de cada cena (`EST`, em `cena.js`) cabe a maquete
  em qualquer ângulo: mudou a cena, medir de novo com `fotos.cjs limites` (prévia, branch `site-analise-estudio`).
- **O movimento explica** (27/12/2026, 21h50): na página da IA, o pedido é escrito, a resposta chega, o fio vai até o celular e o
  resultado pousa no lugar dele; as linhas do dia se enchem com a rolagem e as chaves ligam uma vez. Começa com a parte bem à vista
  (`src/useAVista.js`), para fora da tela e usa só transform e opacity. Bloco surgindo de baixo ao rolar, não.
- O 3D (three.js) é baixado só quando a maquete chega perto da tela, depois do texto.
- Marcação nos prints da Central (`PrintComMarcacao.jsx`): a mesma do app, parada no estado final com "menos movimento".

## Faça e não faça

- Faça: tela real do app no idioma da página; todo texto por chave de tradução; endereços pelas funções de `src/i18n/idiomas.js`.
- Não faça: fundo laranja cheio, luz desfocada, vidro, cartão dentro de cartão, número ou depoimento que não esteja em
  `PRODUCT.md`, nos artigos da Central ou confirmado pelo Francis.

## Origem das imagens

| Imagem | Origem |
| --- | --- |
| `public/telas/<idioma>/<nome>_<claro\|escuro>.webp` | Telas inteiras do app 2.0.6, desenhadas por ele mesmo com a obra de demonstração de cada idioma (`gestao_obras`, branch `telas-site-botoes`, `test_visual/site_206`; como refazer: `docs/site/TELAS_DO_APP.md`). Entram com `python3 ferramentas/telas/telas.py <pasta>`; lista e tamanhos em `src/telas.js` |
| Fotos de obra dentro dessas telas | Desenhos 3D nossos (`test_visual/site_206/fotos3d`), não fotografias: sem licença de terceiros. Podem ser trocados por fotos do Francis |
| `public/maquete/*.webp` | A maquete do próprio site, desenhada por `src/components/maquete/cena.js` |
| `public/logo-obrafacil.webp`, `public/logo-obrafacil-escuro.webp` | Logotipo do ObraFácil, para o papel e para a noite azul |
| `public/bandeiras/*.svg` | Pacote `flag-icons`, copiadas no build |
