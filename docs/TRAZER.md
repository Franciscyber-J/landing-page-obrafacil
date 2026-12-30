# Trazer a obra de um arquivo (`/pt-br/importar-planilha-de-obra`)

Pedido do Francis em 27/12/2026, 21h02, com o título e o tom decididos às 21h06. **Só vai ao ar no dia em que a função ligar para o
público** (`app_settings/app_version.trazer`): o site só promete o que existe. Nos 29 idiomas (pedido do Francis de 30/12/2026, 12h28).

| Parte | Onde |
| --- | --- |
| Seção da página inicial, depois da abertura | `src/components/trazer/SecaoTrazer.jsx` |
| Página para quem procura no Google | `src/components/trazer/TrazerPagina.jsx` |
| Linha na abertura, primeira pergunta da inicial, janela de saída, linha nos planos | `trazer.abertura`, `trazer.inicial`, `trazer.saida`, `pricing.comparar.trazer*` |
| Conteúdo (cenas, formatos, destinos, perguntas) | `src/trazer.js`; textos em `trazer.*` |

Tudo aparece só no idioma com `rotas.trazer` no cadastro. Tirar a palavra de lá desliga tudo junto.

## O tom

- Fala de dono de obra: frase curta e direta. Nada formal.
- Nada que faça pensar em erro ("não entendeu", "dúvida", "corrigir"). A conferência é o controle da pessoa: "Dê uma olhada".
- Nada de "importa tudo", "sem erro", "100%", "um clique" nem tempo que não foi medido. O teste (`src/trazer.test.js`) confere, com a lista
  de palavras de cada língua.

## De onde vem cada afirmação

No gestao_obras, branch `trazer-de-outras-ferramentas`, `docs/estudos/TRAZER_DE_OUTRAS_FERRAMENTAS.md` (E) e `TRAZER_PRIVACIDADE.md` (P).

| O que o site diz | Fonte |
| --- | --- |
| Excel, Google Planilhas em .xlsx, CSV, MS Project em XML, .pod a partir do 1.5.5 e .gan | E, item b |
| Até 20 MB por arquivo | E, item c |
| Vários arquivos da mesma obra contam como uma; só conta quando a obra é criada | E, resumo |
| Grátis 1, Obra Única 1 por mês, PRO 10 no primeiro mês e 3 por mês depois | E, resumo (Francis, 27/12/2026, 14h37). Mudam pelo painel: mudou lá, muda aqui |
| Para onde vai cada coisa | E, "O mapa do dinheiro e do controle" |
| Ninguém da equipe recebe convite | E, item a |
| No grátis, contas a vencer, detalhes das compras e ferramentas a partir da segunda só para ver | E, item c2 |
| Com o aceite do Termo da IA, todo o conteúdo do arquivo, com todas as abas, vai para a Anthropic | Política 2.3 em vigor; o artigo da Central; `docs/ONDE_ESTAMOS.md` do gestao_obras, 28/12/2026, 18h38 |

## Conferir antes de publicar

1. A conferência do app deixa mudar o que vai entrar ("Muda ali mesmo", "Você vê tudo antes e muda o que quiser"). Em 27/12/2026 essa
   parte e a criação da obra ainda não estavam prontas (E, item g, etapa 5).
2. A resposta "Meu arquivo vai para a internet?" igual à Política em vigor. Até 30/12/2026 ela dizia que o arquivo não era enviado inteiro,
   o que deixou de valer com a Política 2.3; foi corrigida nos 29 idiomas.
3. Os limites por plano iguais aos do painel.

## A planilha que vira obra

A planilha é nossa e inventada, com os números da obra de demonstração do idioma, a mesma das telas (`ia_cronograma` e `ia_contas`): nomes,
datas e valores vêm de `src/demonstracao/<idioma>.json`, nunca do texto. O teste confere as contas dela nos 29. Cada linha tem a altura da linha
da tela que ela vira, medida por idioma em `src/demonstracao/medidas.js`. Os dois são refeitos pelo `telas_da_ia.py`
(`docs/PAGINA_DA_IA.md`, "As telas e a obra de demonstração"); enquanto o idioma não tem as próprias telas, a prévia usa as do pt-BR.

As telas de Equipe, Suprimentos e das etapas com o orçado vêm da branch `trazer-telas-site-rapida` do gestao_obras (nunca juntar), item
`7300a_telas_trazersite.txt` da fila; as da própria função, do `7300`. Cada uma entra como cena nova.

## O movimento

Pedido do Francis em 27/12/2026, 21h50. `HistoriaDoArquivo.jsx` conta o tempo; `PlanilhaViraObra.jsx` e `Passos.jsx` desenham.

1. A planilha chega bem à vista: o arquivo ganha o contorno e o passo 1 acende.
2. O fio desce. Em cada etapa, o nome sai da planilha e pousa no app, e a linha ganha o visto. O passo 2 enche no tempo da leitura.
3. O nome da obra ganha o contorno no app e o passo 3 acende.

Recomeça na volta à seção e no botão "Ver de novo". Em outra aba, a planilha cobre a tela aos poucos e vai direto para a leitura.
O fio desce numa curva só, sem parar em cada linha nem dar tranco (`curvaPelosPontos`, `src/movimento.js`). Na página própria é 30% mais curta. Fora da tela, nada
anda. No celular, onde os passos ficam embaixo, eles contam quando a pessoa chega neles. Só transform e opacity. Sem JavaScript ou com
"menos movimento", a página é a do fim da história.

## A medição

O clique no "Começar grátis" leva o lugar na frente do destino de sempre, no evento `comecar_gratis` (`public/tag-google.js`):
`trazer_...` (seção), `trazer_pagina_...` (página) e `trazer_saida_...` (janela de saída).
