# Página da IA (`/pt-br/ia-para-obra`)

Pedido do Francis em 27/12/2026. Sobe com a versão 2.1.0 do app, nunca antes. Código em `src/components/ia`, conteúdo em `src/ia.js`,
textos em `ia.*`. Nos 29 idiomas (pedido do Francis de 30/12/2026, 12h28), cada um com as próprias palavras no endereço (`rotas.ia`).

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

As respostas da conversa de exemplo são os números das próprias telas: as duas contas a vencer, em 2 e em 9 dias (`ia_contas`), e a
estrutura em 80% e atrasada (`ia_cronograma`). Os valores não ficam no texto: `{{total}}`, `{{mao}}` e `{{andaime}}` vêm da obra de
demonstração do idioma (abaixo).

## As telas e a obra de demonstração

As telas vêm do código do app, uma pasta por idioma: `site_ia/<idioma>/<tela>_<claro|escuro>.png` e
`alvo_<tela>_<x>_<y>_<l>_<a>.png` (os lugares em que o fio pousa). A `ia_permitir` é a página de permitir de verdade
(`functions-ia/pagina`), numa pasta à parte. Para pôr no site:

```
python3 ferramentas/telas/telas_da_ia.py <pasta site_ia> --dia <dia das telas, AAAA-MM-DD> --gestao <gestao_obras> \
  --permitir <pasta das ia_permitir> --ligada q09 [--ligada he-IL=q10] [--folhas <pasta>] [idioma ...]
```

- Grava as dez telas, claras e escuras, mede na imagem o fio, as linhas e o nome da obra (`src/demonstracao/medidas.js`) e refaz os dados
  da obra (`src/demonstracao/<idioma>.json`) naquele dia. Idioma em que falta algo não muda, e o motivo aparece na tela.
- `--ligada` é o quadro em que o app avisa "Claude conectado": escolha olhando `quadros/`; um idioma pode ter o seu.
- `--folhas` desenha o que foi medido em cima de cada tela: olhe todas antes do commit.
- Só os dados, sem telas: `node ferramentas/telas/demonstracao.mjs --gestao <gestao_obras> --dia AAAA-MM-DD [idioma ...]`. Obra, cliente,
  pessoas, datas e valores são os do `semear.mjs` do app, escritos como o app escreve naquele idioma.

**Situação em 30/12/2026:** só o pt-BR tem as próprias telas. Nos outros 28 a página mostra as do pt-BR, só para a prévia, e o teste "todo
idioma tem as próprias telas da IA" (`src/telas.test.js`) fica vermelho de propósito: é a trava contra publicar assim. Ele passa sozinho quando o
comando acima gravar os 29.

## Para um idioma entrar

1. A obra de demonstração do idioma no app (`semear.mjs`) e as telas, com o comando acima.
2. `rotas.ia` no cadastro (as palavras que a pessoa digita no Google naquele país) e os textos `ia.*`, `pricing.comparar.ia` e `iaNota`,
   nativos, com as horas e as funções do país.
3. As respostas da conversa conferidas com as telas daquele idioma.
4. As duas páginas olhadas a 390 e a 1440 px.

O build para se um dos sete artigos `ia-*` não estiver publicado: publique a Central da 2.1.0 antes do site.

## O movimento

`ConversaViva.jsx` (a conversa) e `DiaDeObra.jsx` (o dia), com as contas em `src/movimento.js`.

- O pedido é escrito letra por letra pelo relógio, sem depender do número de quadros, e respeita as letras compostas (hindi, tailandês, árabe).
- A resposta chega, o fio sai da etiqueta e pousa na tela do celular, e só então o que ele apontou acende. No árabe e no hebraico, tudo espelhado.
- A tela do celular troca com a nova por cima da de antes, sem o fundo aparecer.
- O dia enche com a rolagem, com um amortecimento curto. Fora da tela, nada anda. Com "menos movimento" ou sem JavaScript, a página é a do fim.
