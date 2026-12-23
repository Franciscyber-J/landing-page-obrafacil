# Registro do aceite de cookies: proposta da function

23/12/2026. Decisão do Francis (07h12): guardar no servidor um registro mínimo do aceite, com código aleatório, data, versão
do aviso e escolha, sem IP e sem dado pessoal. **Isto é só a proposta: nenhuma function foi criada nem publicada.** Sem ela,
o site guarda o registro no próprio aparelho da pessoa e tudo funciona.

## O que o site já faz

- `src/legal/registroDoAceite.js` monta o registro quando a pessoa aceita, recusa ou muda de ideia:

  | Campo | Exemplo | Para quê |
  | --- | --- | --- |
  | `codigo` | `7f3c...` (aleatório) | Juntar a retirada ao aceite da mesma pessoa, sem saber quem ela é |
  | `data` | `2026-12-23T10:12:00.000Z` | Quando ela escolheu |
  | `versao` | data da última mudança do texto do aviso | Qual texto ela leu |
  | `escolha` | `aceito` ou `recusado` | O que ela escolheu |

- O endereço da function fica em `ENDERECO`, hoje vazio. Com ele vazio nada é enviado.
- Com ele preenchido, só esses quatro campos são enviados. Se o envio falhar, o registro fica marcado no aparelho e vai na
  próxima visita. A escolha da pessoa vale na hora, com ou sem servidor.
- Um teste impede mudar o texto do aviso, em qualquer idioma, sem mudar a versão dele.

## A function proposta: `registrarAceite`

No projeto `gestao_obras` (functions v2), chamada por `POST`, só para guardar.

1. **Confere antes de guardar.** Só `POST`, com `Origin` igual a `https://appobrafacil.expertbr.com`, corpo de até 300
   bytes e exatamente os quatro campos: `codigo` no formato do gerador, `data` a no máximo 1 dia do relógio do servidor (ou
   até 90 dias atrás, para o que ficou pendente), `versao` como data e `escolha` numa das duas palavras. Qualquer outra
   coisa é recusada, sem guardar nem registrar o conteúdo.
2. **Guarda em `aceites_de_cookies/{codigo}`** a última escolha e a lista das anteriores (até 10), com a data do servidor.
   Repetir o mesmo envio não cria outro documento.
3. **Ninguém lê pelo site nem pelo app.** Nas regras do Firestore a coleção fica fechada para leitura e escrita; só a
   function grava e só o painel do Firebase mostra.
4. **Nada de IP.** O código não lê nem guarda IP. Atenção: o Google Cloud anota sozinho o IP de cada chamada no registro
   técnico da function. Para cumprir "sem IP", é preciso criar junto uma exclusão desses registros no Cloud Logging. Isso é
   configuração de console, com o seu sim.

## Limite contra abuso

- Teto de 2 instâncias e tempo máximo de 10 segundos: um ataque deixa a function lenta, não cara.
- Contador por dia no Firestore, com teto de 20.000 registros novos por dia. Passou disso, a function responde "agora não" e
  o site tenta de novo na próxima visita da pessoa.
- **Sem App Check nem reCAPTCHA de propósito:** eles carregam arquivos do Google antes de a pessoa aceitar, que é
  justamente o que você decidiu não fazer.
- O limite por pessoa pede guardar IP ou aparelho. Fica de fora pelo mesmo motivo.

## Prazo de guarda

Recomendo **24 meses depois da última escolha**, apagado sozinho pelo prazo automático do Firestore (campo `expira_em`). É
tempo bastante para provar a escolha enquanto ela está valendo, e o registro não diz quem é a pessoa. Se você preferir
seguir o prazo de 5 anos do Código de Defesa do Consumidor, é só trocar o número. Vale confirmar com quem cuida da parte
jurídica.

## Custo

Cada escolha custa uma chamada, uma leitura e uma ou duas gravações pequenas. Pela tabela que conheço, 10 mil escolhas por mês
ficam em centavos de dólar, e 100 mil, abaixo de US$ 1. Antes de publicar, confiro a tabela do dia.

## O que falta para ligar (cada passo com o seu sim)

1. Escrever a function, a regra fechada e os testes no `gestao_obras`, em branch própria.
2. Publicar a function e as regras; ligar o prazo automático e a exclusão dos registros técnicos.
3. Pôr o endereço em `ENDERECO` e na lista de endereços liberados do `hospedagem/.htaccess`.
4. Acrescentar uma linha na Política de Privacidade dizendo que a escolha fica registrada sem identificar a pessoa, nos 29
   idiomas.

Decisões suas: o prazo (24 meses ou 5 anos) e se a recusa também é registrada (hoje sim: os quatro campos valem para as duas
escolhas).
