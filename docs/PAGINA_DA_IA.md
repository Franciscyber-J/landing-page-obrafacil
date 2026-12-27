# Página da IA (`/pt-br/ia-para-obra`)

Pedido do Francis em 27/12/2026. Sobe com a versão 2.1.0 do app, nunca antes. Código em `src/components/ia`, conteúdo em `src/ia.js`,
textos em `ia.*`. Hoje só em pt-BR; os outros 28 idiomas entram depois do OK dele.

## De onde vem cada afirmação

`functions-ia/` e `lib/` são do gestao_obras; os artigos são os da Central (`ajuda/artigos/conta-plano`).

| O que a página diz | Fonte |
| --- | --- |
| Consulta e registra com o papel da pessoa em cada obra | artigo `ia-o-que-pode-fazer`; `functions-ia/src/permissoes.ts` |
| Seis chaves ligadas (com "Ver o financeiro") e sete desligadas | `functions-ia/src/chavesDaIa.ts`; `lib/screens/ia_conectada/ia_conectada_estado.dart`; `firestore.rules` |
| O RDO nasce como rascunho, que só a pessoa vê | artigos `ia-o-que-pode-fazer` e `rascunho-da-ia` |
| Gasto por etapa; ocorrência com prioridade | `functions-ia/src/catalogo/financeiro.ts` (`financeiro.summary`); `catalogo/gravar/ocorrencias.ts` |
| O que não volta espera o sim; obra, lançamento, compra e conta pedem também o sim no app | artigos `ia-o-que-pode-fazer` e `ia-desconectar-e-registro`; `catalogo/semvolta/` |
| Só a pessoa muda as chaves; registro de 180 dias; desconectar vale na hora | artigos `ia-seguranca-e-chaves` e `ia-desconectar-e-registro`; `functions-ia/src/colecoes.ts` |
| A ligação vale até 180 dias, ou 30 sem uso | Termos 2.3 e `functions-ia/src/login` |
| A senha não vai para a IA | artigo `ia-seguranca-e-chaves` |
| Convidados só com a liberação do gestor, por obra e função | artigo `ia-convidados` |
| Chat no app: chave de API, teto por mês, até 20 fotos que não vão à IA, voz do celular | artigo `ia-chat-no-app` |
| Só no Obra Única e no PRO, sem cobrança a mais | `iaVendaPlanos`; artigos `ia-conectar-*` |
| Claude: um conector personalizado até no plano gratuito; vale no app de celular | support.claude.com, artigo 11175166 |
| ChatGPT: pelo site, conforme o plano e a conta | developers.openai.com, "custom MCP server"; artigo `ia-conectar-chatgpt` |
| Gemini: o Google libera aos poucos | artigo `ia-conectar-gemini` |
| Treino: a pessoa escolhe nas configurações, em conta pessoal | os dois endereços de `PRIVACIDADE_DAS_IAS` (`src/ia.js`) |

As respostas da conversa de exemplo são os números das próprias telas: R$ 5.520,00 em duas contas, em 2 e em 9 dias (`ia_contas`), e
Estrutura em 80% e atrasada (`ia_cronograma`). Trocou a tela, confira o texto.

## As telas

Vêm do código do app: branch `ia-telas-site-rapida` do gestao_obras (nunca juntar), item `7211a_telas_iasite.txt` na fila. As imagens saem
em `D:\Downloads\000_claude\telas\ia-telas-site-rapida\site_ia`. Para pôr no site:

```
python3 ferramentas/telas/telas_da_ia.py <pasta site_ia> --ligada q07
```

Ele troca as dez telas, claras e escuras, e acerta o lugar do fio em `src/ia.js`; se faltar alguma, não grava nada. `q07` é o quadro em que o
app avisa "Claude conectado": escolha olhando `quadros/`. A `ia_permitir` é a página de permitir de verdade (`functions-ia/pagina`), com resposta
e conta de exemplo: só muda se ela mudar.

**Até a fila rodar (27/12/2026):** `ia_diario`, `ia_contas` e `ia_cronograma` são prints de hoje, só claros; `ia_ligar`, `ia_ligada`,
`ia_conectada` e `ia_chat` são do visual antigo, e `ia_chaves`, `ia_registro` e `ia_convidados` repetem a `ia_conectada`. Não publicar assim.

## Para um idioma entrar

1. Os prints em `public/telas/<idioma>` e o idioma em `TELAS_NOVAS` (`src/telas.js`).
2. `rotas.ia` no cadastro e os textos `ia.*`, `pricing.comparar.ia` e `iaNota`, nativos (as horas e a moeda também).
3. Os números da conversa conferidos com as telas daquele idioma.

O build para se um dos sete artigos `ia-*` não estiver publicado: publique a Central da 2.1.0 antes do site.
