# Comparação dos planos (seção de preços)

Pedido do Francis, 26/12/2026: levar para o site do ObraFácil a ideia da comparação do site do SocialWorld (só o que muda, os
planos lado a lado no computador, dois frente a frente no celular, e o ajudante que aponta o plano), com o visual do ObraFácil.

- Tela: `src/components/inicio/Comparacao.jsx` e `Comparacao.module.css`, dentro de `Precos.jsx`, embaixo dos cartões.
- Linhas e ajudante: `src/comparacaoDosPlanos.js` (teste: `src/comparacaoDosPlanos.test.js`).
- Textos: `pricing.comparar` e `pricing.pro.nome` em `src/i18n/textos/`. Preços: `src/i18n/pricing.js`.

## De onde vem cada linha

Conferido em 27/12/2026 no `gestao_obras`, branch `integra-210` (`9dd0a570a`). Os limites estão iguais em dois lugares:
`lib/utils/plano.dart` (app, `LimitesDoPlano`, a coluna "App") e `functions/src/planoDaConta.ts` (servidor, `LIMITES_POR_PLANO`,
linhas 120 a 172). O texto publicado que diz o mesmo está em `ajuda/artigos/conta-plano/gratis-x-pro.json` (pt-BR).

| Linha | Grátis | Obra Única | PRO | App (`plano.dart`) | Onde mais |
| --- | --- | --- | --- | --- | --- |
| Obras ao mesmo tempo | 1 | 1 (arquive e comece a próxima) | Sem limite | 84, 102, 120 | `functions/src/obraUnicaRegras.ts`, linhas 4 a 17; `firestore.rules`, `planoSemLimiteDeObras`, 1565; artigo `obra-unica` |
| Por quanto tempo | 30 dias; depois só leitura, nada é apagado | Enquanto assinar | igual | 160 a 165 (só leitura) | `functions/src/prazoGratisRegras.ts`, linha 15; artigo `conta-so-leitura` |
| Relatórios PDF | 7 por mês | Sem limite | igual | 87, 105, 123 | `functions/src/relatorioDoMes.ts`, linha 34; `lib/services/relatorio_access_service.dart`, 372 |
| Nos seus PDFs | Marca d'água | A sua logo e o seu rodapé | igual | 88, 106, 124 | `lib/services/pdf/pdf_commons.dart`, 647; artigo `logo-nos-relatorios` |
| Fotos e arquivos | 250 MB | 10 GB | igual | 85, 103, 121 | `lib/services/manager/quota_service.dart` (`_limitFree`, `_limitProBase`) |
| Convidados por obra | 1 de cada função | Sem limite | igual | 89, 107, 125 | `lib/screens/obra_hub/tabs/membros_view.dart`, 1045; artigo `limite-convites-gratis` |
| Checklists de qualidade | 3 no total, modelos prontos | Sem limite e modelos próprios | igual | 90 e 91, 108 e 109, 126 e 127 | `firestore.rules`, 2832 (o painel pode mudar o 3: se mudar, muda aqui) |
| Contas a pagar e a receber | Não tem | Vencimento com aviso, parcelas, fluxo de 30 dias | igual | regra própria | `lib/utils/financeiro/recursos_do_financeiro.dart`, 42 a 48; `functions/src/contasDoFinanceiro.ts`, 20 |
| Dossiê da obra | Não tem | Incluído | igual | 98, 116, 134 | `lib/screens/obra_hub/dossie/dossie_da_obra.dart`, 63 |
| RDOs em ZIP e arquivos sem internet | Não tem | Incluído | igual | 96 e 97, 114 e 115, 132 e 133 | `functions/src/pdfExport.ts`, 990; `lib/screens/obra_hub/tabs/arquivos_view.dart`, 995 |
| Acesso Cliente | Não tem | Opcional, taxa única por obra | igual | 92, 110, 128 | `lib/screens/obra_hub/widgets/modal_configuracao_cliente.dart`, 125 |

A barra embaixo de "Fotos e arquivos" está em escala verdadeira (250 MB perto de 10.240 MB).

Fora do quadro, de propósito:

- **+20 GB**: já está nas notas embaixo do quadro.
- **Trazer dados de outra conta**: tem exceções (não vale na cortesia nem no teste) que não cabem numa linha.
- **O que é igual nos três** (portal do cliente, uso sem internet, cronograma, RDO): a comparação só mostra o que muda.

## A linha da IA

**IA conectada**: o Grátis não tem; o Obra Única e o PRO têm (`iaVendaPlanos` no app). Entrou em 27/12/2026 para subir com a
2.1.0. Só aparece no idioma que tem a página da IA (`rotas.ia`), junto com os textos dela: `docs/PAGINA_DA_IA.md`.

## A linha de trazer a obra de um arquivo

Grátis 1 obra; Obra Única 1 por mês; PRO 10 no primeiro mês e 3 por mês depois. Só aparece no idioma com `rotas.trazer`: `docs/TRAZER.md`.
É a segunda linha, com a das obras ativas, em que o Obra Única difere do PRO.

## O ajudante

Três perguntas de duas respostas. Abre com "Duas ou mais" e "Usar no dia a dia", para a primeira sugestão ser o PRO; a resposta é o menor plano que dá conta (`planoIndicado`).

| Obras | O que quer primeiro | Logo nos PDFs | Plano |
| --- | --- | --- | --- |
| uma ou mais | conhecer | ainda não | Grátis |
| uma | usar no dia a dia, ou conhecer com a logo | | Obra Única |
| duas ou mais | usar no dia a dia, ou conhecer com a logo | | PRO |

## Como se comporta

- Mensal ou anual é um só para os cartões, a resposta do ajudante e o quadro.
- A partir de 600 px, três colunas; o que o PRO repete do Obra Única fica mais claro, e sobra em destaque só o que ele tem a mais.
- Até 599 px, dois planos, trocados em cima. Escolher o plano que está do outro lado troca os dois de lugar. No par Obra Única e
  PRO, as linhas iguais somem e fica a frase "No resto, os dois são iguais".
- O ajudante marca o plano com um traço laranja e, no celular, põe o plano frente a frente com o vizinho.
- Sem JavaScript, somem os controles e aparecem os três planos.

## Mudou um limite no app?

`src/comparacaoDosPlanos.js`, o texto nos 29 idiomas (o teste confere os números), os itens dos cartões (`pricing.*.itens`),
a pergunta 11 da página inicial (checklists) e esta tabela.
