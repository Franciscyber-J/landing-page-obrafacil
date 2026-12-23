# Site da ExpertBR (expertbr.com)

A casa da marca ExpertBR, o estúdio dos aplicativos: apresenta a ExpertBR em poucas linhas, um painel por aplicativo
(ObraFácil no ar; Orbit "em breve"), "sobre", contato e as políticas. Feito em 20/11/2026 (decisão do Francis,
`gestao_obras/docs/ONDE_ESTAMOS.md`, entradas de 20/11 07h29 e 07h34), na branch `site-expertbr`.

**A empresa ainda não existe formalmente.** O site não tem CNPJ, razão social, endereço, telefone, número de
pessoas, clientes, prêmios nem nenhum dado inventado, e os dados estruturados também não (o build confere:
`ferramentas/conferir.mjs`, `CAMPOS_PROIBIDOS`). O logotipo é o "Rumo", aprovado pelo Francis em 20/11/2026 (confirmado com print às
12h26; ver "Logotipo").

Publicação na Hostinger e caminho de volta: **`PUBLICAR.md`** (nesta pasta).

## O que tem e de onde vem

| Parte | Origem |
| --- | --- |
| Aplicativos (cartões, menu, dados para o Google, llms.txt) | `src/produtos.js`: um item por app. **App novo = um item a mais** e os textos dele |
| Textos da ExpertBR | `src/textos/<idioma>.json` (29 idiomas, mesmo modelo do site do ObraFácil: base completa, variante só com o que muda) |
| Textos do ObraFácil no cartão dele (frase, descrição, recursos, plataformas, "plano grátis sem prazo") | os do site do ObraFácil (`src/i18n/textos`), pela chave `obrafacil:...`: os mesmos textos e números do site dele, sem cópia |
| Telas do ObraFácil | prints reais do app, em `sites/expertbr/public/telas/<idioma>` (cópia própria: o site do ObraFácil passou a usar outras telas em 23/12/2026) |
| Idiomas, endereços (`/pt-br/`), escolha pelo navegador | cadastro do site do ObraFácil (`src/i18n/registro.js`, `src/i18n/idiomas.js`): idioma novo lá entra aqui também |
| Cores, medidas, fontes, botões | `sites/expertbr/src/base/` (cópia, de 23/12/2026, do que o site do ObraFácil usava antes do visual "A maquete"; assim a mudança de lá não muda este site) |
| Fontes do japonês, árabe, hindi... | `sites/expertbr/src/base/fontes/<escrita>.css` (escrita nova: criar aqui também): cada página liga só a da escrita dela |
| Política de segurança, cache e endereços | `hospedagem/.htaccess` (vai para `public_html/.htaccess`) |

Os aplicativos ficam cada um num subdomínio do expertbr.com, que não muda (decisão do Francis, 20/11/2026, 07h34):
ObraFácil em `appobrafacil.expertbr.com`, Orbit em `orbit.expertbr.com`, os próximos no mesmo padrão (o teste
confere o formato do endereço). O Orbit está "em breve": o endereço fica guardado em `src/produtos.js`, mas o cartão
não tem link, preço nem data, e o Orbit não entra nos dados estruturados nem no llms.txt com endereço.

Contato: `suporte@appobrafacil.expertbr.com` (o e-mail oficial do suporte do ObraFácil, `src/links.js`). Políticas:
os Termos de Uso e a Política de Privacidade do ObraFácil, no idioma da página, até a ExpertBR ter os dela.

## Comandos (na raiz do repositório)

| Comando | O que faz |
| --- | --- |
| `npm run expertbr:build` | confere os textos, gera o site em `sites/expertbr/dist` (uma página pronta por idioma, sitemap.xml, robots.txt, llms.txt) e confere tudo; qualquer problema para o build |
| `npm run expertbr:test` | testes do site (também rodam no `npm test` da raiz) |
| `npm run expertbr:idiomas` | só a conferência dos textos dos 29 idiomas |
| `npm run expertbr:htaccess` | regrava o bloco dos idiomas do `hospedagem/.htaccess` (idioma novo no cadastro) |
| `npm run expertbr:previa` | abre o `dist` em `http://localhost:4174` (a raiz escolhe o idioma pelo navegador) |
| `npm run expertbr:pacote -- D:\Projetos\pacotes_site` | zip do `dist` e cópia do `.htaccess` para enviar (só da `main`, sem mudança pendente) |
| `node sites/expertbr/ferramentas/verificar.mjs` | confere o expertbr.com no ar; com `--fotografar-obrafacil`/`--comparar-obrafacil`, prova que o ObraFácil não mudou |
| `py sites/expertbr/ferramentas/imagens.py` | refaz as imagens da marca (ver "Imagens") |

## Páginas e endereços

- `/pt-br/`, `/en-us/`, `/ja-jp/`... uma página por idioma, com o texto no HTML (React só no build, em
  `src/servidor.jsx`; o navegador recebe a página pronta). O único script no navegador é `src/cliente.js` (botão do
  tema e menu de idiomas, 1 KB); a página funciona inteira sem ele. Sem nada de terceiros.
- `/` leva ao idioma do navegador (302 no servidor, igual ao site do ObraFácil); sem servidor (prévia), o script faz.
- Seções com a palavra do idioma (`#aplicativos`, `#apps`, `#アプリ`): `ancoras.*` nos textos.
- Cada página: título, descrição, canonical, hreflang dos 29 idiomas + x-default (a raiz), Open Graph com a imagem
  `og.png` e dados estruturados (Organization, WebSite, WebPage e um SoftwareApplication por app no ar).

## Idioma novo

O idioma entra pelo cadastro do site do ObraFácil (`src/i18n/LEIAME.md`). Aqui falta: `src/textos/<código>.json`
(base: todas as chaves, escritas de forma nativa, sem tradução palavra por palavra; variante: só o que muda),
`npm run expertbr:idiomas` sem erro, `npm run expertbr:htaccess` e enviar o `.htaccess` novo. O teste acusa o que
faltar.

## Direção visual

Mesmo mundo do site do ObraFácil (tokens, Bricolage Grotesque nos títulos e Manrope no texto, laranja só na ação e no
destaque, claro e escuro), com composição de estúdio: título grande ("Um aplicativo para cada **trabalho**."), o
elenco dos apps em linha logo na primeira dobra (como os créditos de um estúdio) e um painel por app na cor dele. O
ObraFácil no painel azul do site dele, com as telas reais subindo da borda; o Orbit em coral (a cor do cliente no
logotipo "Monograma" dele, `marcas/orbit-monograma.svg`), com um desenho simples das três conversas
chegando numa caixa só (sem tela inventada e sem logotipo de outra empresa). Sem gradiente no texto, sem selo em
cima dos títulos, sem cartões iguais de ícone e texto.

- Árabe e hebraico da direita para a esquerda (só lados lógicos no CSS); japonês e chinês quebram a linha entre
  palavras; nas escritas fora do latim os títulos não têm a letra apertada.
- Celular de 360 e 390 px sem rolagem para o lado (conferido nos 29 idiomas, com o menu aberto).
- Movimento: só o giro lento da órbita do Orbit, parado com "menos movimento".

## Logotipo

"Rumo" (aprovado pelo Francis em 20/11/2026; confirmado com print às 12h26, depois de um engano de leitura do
número que chegou a aplicar o "Órbita" nesta branch): um globo de linhas azul (o mundo), um ponto laranja no
hemisfério sul (o Brasil, o "BR") e, saindo dele, a fita laranja que corta o globo e termina em seta (o rumo, o
crescimento). Linha aberta, azul-marinho `#154F84` e laranja `#E8811F` (os do logotipo do ObraFácil), letra Montserrat
convertida em contorno: "Expert" em negrito azul e "BR" normal laranja. Mesma família do logotipo do ObraFácil.

| Arquivo (em `public/`) | Uso |
| --- | --- |
| `logo/expertbr.svg` | topo, rodapé e raiz no tema claro (e sem JavaScript) |
| `logo/expertbr-escuro.svg` | o mesmo no tema escuro (linha azul-clara `#7FB3EA`, "Expert" branco) |
| `logo/simbolo.svg`, `logo/simbolo-escuro.svg` | só o símbolo (ícone do iPhone e outros usos) |
| `favicon.svg` | a versão de 16-32 px (abaixo); no navegador em modo escuro a linha fica azul-clara |

- Na página: `Marca` em `src/Pagina.jsx`, uma imagem por tema (o CSS mostra a do tema), com o texto alternativo
  "ExpertBR" e o link com "Página inicial da ExpertBR" (`nav.inicio`). Altura: 36 px no topo do computador, **28 px
  no celular** (até 760 px; o botão de idioma e o do tema cabem na linha, conferido em 390 px nos 29 idiomas), 40 px
  no rodapé e 56 px na raiz.
- **Favicon (16 a 32 px):** o globo inteiro tem três linhas finas que empastam em 32 px, e só o anel com a seta (a
  versão pequena da rodada 2) perdia o globo e lembrava o símbolo do masculino (♂). A versão pequena guarda o anel e o
  meridiano em traço grosso (o paralelo sai: é o único corte), o ponto do Brasil maior e a seta maior
  (`rumo_favicon` em `ferramentas/marca/simbolos.py`). Dos 40 px para cima (ícone do iPhone, topo, rodapé) vale o
  desenho inteiro.
- Desenho: `ferramentas/marca/desenhar.py` (com `simbolos.py` e `texto.py`) grava os SVG; o que fazer para rodar
  está no começo do arquivo (precisa da Montserrat numa pasta fora do repositório). Só rodar se o desenho mudar.

## Imagens

Todas geradas por script, nada de banco de imagens: os SVG do logotipo e o `favicon.svg` por
`ferramentas/marca/desenhar.py`; os PNG por `ferramentas/imagens.py`, que fotografa esses SVG:
`apple-touch-icon.png` (o símbolo sobre fundo branco, 180 px), `logo.png` (o logotipo horizontal sobre fundo branco,
1200 x 300, logotipo dos dados estruturados), `og.png` (prévia do link: o logotipo e os apps da casa, sem texto de
idioma), `marcas/obrafacil.webp` (reduzida de `public/favicon.png` do site do ObraFácil). `marcas/orbit-monograma.svg` é o
ícone do Orbit: o logotipo "Monograma" (aprovado em 20/11/2026, 13h07) no quadrado branco, como o do ObraFácil, gerado
no repositório do Orbit (`python3 ferramentas/marca/gerar_marca.py --expertbr sites/expertbr/public/marcas`, com o
caminho desta pasta).

## Conferência

- O build confere cada página (título, descrição, canonical, hreflang, dados estruturados sem dado inventado, links
  internos, âncoras, imagem sem texto alternativo, script ou estilo embutido) e o sitemap, robots e llms.txt.
- **Teste do `.htaccess` num Apache local** (feito em 20/11/2026): um Apache 2.4 com as duas pastas como na Hostinger
  (`public_html` do expertbr.com e `public_html/appobrafacil` do ObraFácil, com o `.htaccess` de verdade de cada
  um). `verificar.mjs --endereco http://127.0.0.1:8088` passou inteiro (29 páginas, raiz por idioma, WordPress, 410,
  cabeçalhos). E o ObraFácil respondeu **igual** (status, destino e todos os cabeçalhos de 18 endereços) com o
  `.htaccess` do WordPress de hoje, sem nenhum `.htaccess` em cima e com o novo; um cabeçalho posto de propósito
  sem a marca `env=EXPERTBR` apareceu nos 18 (prova de que o teste pega vazamento).
- A política de segurança (`Content-Security-Policy`, valendo de verdade, não só aviso) foi conferida no navegador
  nas 29 páginas e na raiz: nenhum bloqueio, tema e menu funcionando.
