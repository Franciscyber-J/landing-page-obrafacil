# Estudo do site novo (a maquete)

22/12/2026. Pedido do Francis (22h05 e 22h08): antes de fazer o site inteiro no visual da maquete, levantar tudo o que o
site de hoje tem, para não perder nada, e fazer o novo nascer certo para o Google.

Este estudo não muda nada no site. A prévia está em `docs/previas/site_maquete/`. O levantamento foi feito no código (branch
`site-analise-estudio`) e no site no ar, só com leitura.

## Resumo

1. **O que muda é a aparência.** O site tem duas camadas: o motor (endereços, idiomas, páginas prontas para o Google,
   atendimento, cookies, medição, Central, modelos, Termos) e o desenho. O motor fica inteiro. O trabalho novo é no
   desenho: componentes, estilos e a maquete.
2. **Nenhum endereço muda.** São 248 páginas por idioma no mapa do site (um pouco mais no pt-BR), nos 29 idiomas, mais os
   PDFs dos modelos. Um teste novo compara a lista de hoje com a do site novo e impede a publicação se faltar uma.
3. **O maior achado para o Google:** a página inicial não tem nenhum link direto para um artigo da Central nem para um
   modelo grátis. Ela só leva às duas páginas de entrada. Isso ajuda a explicar as 1.700 páginas "detectadas, mas não
   indexadas". O site novo pode resolver sem mexer em endereço.
4. **Um alerta (resolvido em 23/12/2026: o Google não recebe o 403):** a proteção da Hostinger respondeu "Checking your browser" (erro 403,
   com ordem de não indexar) para parte das minhas leituras, inclusive no `robots.txt`. Ver "Alerta da Hostinger".
5. **Textos atrasados:** o site não fala da IA conectada, do chat de IA, do "Pedir à IA", do Personalizar com o atalho
   Sócio nem de criar a obra pelo projeto. Estão na lista de sugestões, para você aprovar.

## 1. O que existe hoje e o que preservar

Colunas: o que preservar, o que muda no visual, como conferir que não quebrou.

### 1.1 Páginas

| Página | O que preservar | O que muda no visual | Como conferir |
| --- | --- | --- | --- |
| Início (`/pt-br/`, 29 idiomas) | Título, subtítulo, botões, os 4 campos, "Chega de responder", recursos, papéis, depoimentos (com o aviso de autorização), planos, 11 perguntas, chamada final. Âncoras no idioma (`#precos`, `#pricing`...) | A maquete, as telas da 2.0.6, a forma arredondada do app | Texto da página antes e depois, comparado chave por chave; cada âncora abre no lugar certo nos 29 idiomas |
| Central: início (`/pt-br/ajuda`) | Busca (sem acento, por relevância, com setas, Enter e Esc), buscas comuns, guias, assuntos com a contagem, filtro por perfil, essenciais, suporte | Busca em pílula, seletor com a lente, blocos numa moldura só | Os testes da busca (`busca_casos.json`) e a prévia |
| Central: assunto | Lista inteira dos artigos do assunto, trilha, busca compacta | Lista arredondada | Todo artigo do assunto aparece, contado contra o índice |
| Central: artigo (cerca de 215 por idioma) | Passos, negrito e links entre artigos, print com a **marcação animada**, moldura de celular (furo no Android, pílula no iPhone), sumário, pré-requisitos, relacionados, anterior e próximo, "também em", aviso de programa, "Faça junto com o app" | Números em círculo ligados por uma linha, cartões arredondados | Marcação no mesmo ponto do print; nenhum link quebrado (o build já confere) |
| Modelos grátis: lista | Diário de obra e 27 checklists por grupo, contagem de itens e críticos, PDF direto na lista, aviso técnico, o que o app faz | Lista com pílula do PDF | 28 modelos por idioma; cada PDF abre |
| Modelos grátis: modelo | Itens por seção, critério de aceite, críticos, foto obrigatória, como usar no papel, PDF em A4 ou Carta, outros modelos | Ficha arredondada | Item por item contra `src/modelos/dados` |
| Termos e Política | Texto do Firestore no idioma, versão e data, versão nova antes de valer, sumário, seção `#s15` do aviso de cookies | Só letra, larguras e cartões | Texto idêntico ao publicado; âncora `#s15` abre |
| Suporte (`/pt-br/suporte`) | Canais pelo país, e-mail, chamado, Central, lojas | Cartões arredondados | Canal certo no Brasil, nos EUA e no Japão |
| Perfil (`/pt-br/perfil`) | Link dos e-mails de cobrança; fora do Google | Idem | O link do e-mail abre; `noindex` continua |
| Volta do pagamento (4 compras mais a geral) | Endereços que a Stripe e as lojas usam; fora do Google; identificador da sessão descartado | Idem | Os 5 endereços nos 29 idiomas |
| `/black` | Página de campanha sozinha, só no Brasil, sem topo nem rodapé; iPhone e Android vão direto para a loja; computador mostra o código para copiar | Pode ficar como está | Abrir como iPhone, Android e computador |
| Não encontrada | 404 de verdade, texto no idioma, links para o início e a Central | A maquete no terreno vazio | Endereço inventado responde 404 em cada idioma |
| Exclusão de conta | Hoje é a resposta 8 das perguntas e um artigo da Central. As lojas pedem um endereço para isso | Nada | Conferir na Play Console e na App Store qual endereço está cadastrado antes de publicar |

### 1.2 Peças que aparecem em todas as páginas

| Peça | O que preservar | O que muda no visual | Como conferir |
| --- | --- | --- | --- |
| Topo | Recursos, Preços, Modelos grátis, Central, idioma, tema, Entrar, Começar grátis; linha de leitura | Pílula de 60, como o cabeçalho do app | Teclado, leitor de tela, 360 a 1440 |
| Menu de idiomas | 29 idiomas, bandeira local (nada de fora), nome no próprio idioma, marca no atual, troca **para a mesma página** no outro idioma, escolha guardada | Três colunas no computador; folha de baixo no celular, com o nome inteiro em vez da sigla | Trocar em cada tipo de página e cair na equivalente |
| Claro e escuro | Segue o aparelho, guarda a escolha, sem piscar (`tema.js`) | As telas do app também mudam de tema | Nenhum pisca ao abrir no escuro |
| Começar grátis | Celular vai para a loja do aparelho; computador, para o cadastro, com `?idioma=` | Pílula de contorno | Abrir como Android, iPhone, iPad e computador |
| Atendimento | WhatsApp, Max ou os dois, pelo país do fuso horário; número vem do painel; conversa só carrega quando abre; aviso de IA; equipe pode assumir | Botão e painel arredondados | Os 28 testes de `atendimento.test.js` e o simulador |
| Conversa do "antes" | Um aplicativo por país: WhatsApp, LINE, KakaoTalk, Zalo, Telegram, Viber, Messenger ou mensagens do celular | Nada, só o tamanho | Teste `aplicativoDeMensagens.test.js` e uma foto por aplicativo |
| Cookies | Aviso com recusar igual a aceitar; reabre pelo rodapé. **Muda (Francis, 23/12/2026, 07h12): nada de terceiro carrega antes do aceite, nem a tag do Google em modo sem cookie; ao retirar o aceite, os cookies de medição são apagados e a tag não volta** | Cartão arredondado | Recusar, aceitar e retirar: a rede não pode ter pedido ao Google antes do aceite nem depois da retirada, e não sobra cookie `_ga*` nem `_gcl*` |
| Convite de saída | Uma vez por visita; no celular só depois de 30 s e metade da página; espera os cookies; sem desconto | Janela 28 | Os três gatilhos |
| Rodapé | Produto, baixar, legal, contato pelo país, idioma, ano no calendário do idioma | Botão de idioma com a bandeira | Links iguais aos de hoje |
| E-mails | Imagens de `public/email` usadas em e-mails já enviados | Nada | Nunca apagar nem trocar o nome |
| Fontes dos PDFs do app | `fontes/pdf/*`, com liberação para o app web | Nada | O verificador já confere |
| Instalador do Windows | `/download/Instalador_ObraFacil_Windows.exe` | Nada | O verificador já confere |

### 1.3 Motor (não muda)

| Parte | Como é | O que preservar | Como conferir |
| --- | --- | --- | --- |
| Endereços | `src/i18n/registro.js`: palavra de cada idioma, na escrita dele | Tudo | Comparação dos endereços (seção 3) |
| Redirecionamentos | `.htaccess` da raiz (1.016 linhas, gerado) e um por idioma: antigos do WordPress, barra no fim, maiúsculas, `.html`, artigo pelo id (301), artigo retirado (410), 404 | Tudo, sem editar à mão | `htaccess.test.mjs`, `servidor.test.mjs` e `hospedagem/verificar.mjs` no ar |
| Páginas prontas | O build grava o HTML com o texto de cada página | Texto no HTML, sem depender da maquete | `conferir.mjs` e abrir sem JavaScript |
| Título, descrição, `canonical`, `hreflang`, Open Graph | `src/seo/` | Iguais, letra por letra | Comparação da seção 3 |
| Dados estruturados | Aplicativo com preços do país, empresa, site, perguntas, trilha, passo a passo e lista dos modelos | Iguais; só a lista de telas (`screenshot`) ganha as novas | JSON comparado antes e depois |
| Mapa do site, `robots.txt`, `llms.txt` | Um mapa por idioma, robôs de IA liberados | Mesma cobertura | Contagem por idioma |
| Preços | `pricing.js`, 22 moedas, casas certas (rupia, florim e dólar de Taiwan sem centavos) | Tudo | Testes e uma foto por moeda |
| Números e datas | `formatos.js` | Tudo | `formatos.test.js` |
| Medição | Google Ads e Analytics depois do aceite; `data-conversao` em cada botão; registro mínimo do aceite (código aleatório, data, versão do aviso e escolha), guardado no aparelho até existir a function. **O Pixel da Meta não entra** (os anúncios da Meta levam a instalar o app, que já tem o kit da Meta) | O atributo `data-conversao` em **todos** os botões novos | Teste que conta os botões por tipo, antes e depois |
| Segurança | Cabeçalhos, política de conteúdo em modo de teste, nada embutido no HTML | A maquete tem de vir de arquivo próprio do site | Console sem aviso da política |
| Direita para a esquerda | Árabe e hebraico | A maquete espelha a viagem; os textos já espelham | `direcao-css.test.js` e fotos |
| Testes | 29 arquivos de teste | Continuam todos | `npm test`, `npm run idiomas`, `npm run lint`, `npm run build` |

### 1.4 Desempenho

- A maquete pesa cerca de 130 KB comprimida. Ela entra **depois** do texto, só no início, e só quando o navegador estiver
  livre. Central, modelos, Termos e Suporte usam uma imagem pronta dela, sem 3D.
- Sem 3D, com economia de dados ou com "menos movimento", aparece a imagem pronta.
- Limites para aprovar: maior elemento da tela em até 2,5 s e sem pulo de conteúdo (até 0,1) num celular simples; o
  JavaScript das páginas de leitura não cresce.
- `public/` tem 18 imagens antigas (`mobile-*.png`, `desktop-*.png`, cerca de 13 MB) que nenhum arquivo do site usa mais.
  Antes de tirar, conferir no registro da Hostinger se alguém ainda pede (e-mail, loja, anúncio).

## 2. Google: situação e plano por motivo

Números que o Claude leu no Search Console em 22/12 (relatório de 17/12): 5.680 indexadas e 2.450 não indexadas. Em 28 dias:
733 cliques, 54 mil impressões, 1,4% de cliques, posição média 8.

A conta fecha com o que está no ar: perto de 7.200 páginas nos mapas dos 29 idiomas e 812 PDFs (28 por idioma) dão umas 8 mil.

| Motivo | Quantas | O que é | O que fazer |
| --- | --- | --- | --- |
| Detectada, não indexada | 1.700 | O Google sabe que existe e ainda não foi ler. É fila: site novo, muitos idiomas, poucos links até elas | Ligações internas (2.1). O Google ignora a "prioridade" escrita no mapa do site, então ela não resolve |
| Rastreada, não indexada | 199 | Leu e não achou necessário guardar. Inclui PDFs, que repetem a página do modelo | PDFs: apontar a página como a oficial (2.2). Modelos: texto de abertura próprio de cada um |
| Google escolheu outra canônica | 423 | Inglês do Reino Unido, da Austrália e do Canadá quase igual ao dos EUA | Aceitar (2.3) |
| `noindex` | 57 | Perfil (de propósito) e artigos lidos quando a Central não carregou. `/ru-kz/справка/abrir-chamado` hoje já leva (301) ao endereço certo | Pedir a validação de novo. O Perfil continua fora |
| 404 | 34 | Artigos do CUB fora do Brasil, hoje 410 de propósito | Nada. Saem sozinhos |
| Redirecionamento | 25 | Endereços antigos que levam aos novos | Nada. É o certo |
| Soft 404 | 3 | Conferi os três agora: respondem 301 para o endereço certo | Esperar a validação em andamento |
| Cópia sem canônica | 3 | 2 PDFs e `/en-ca/privacy-policy/` com barra. Este já responde 301 | O mesmo ajuste dos PDFs |

### 2.1 Ligações internas (o que mais deve ajudar)

Hoje, da página inicial até um artigo são três passos: início, Central, assunto, artigo. No site novo:

1. **No início, um trecho "Comece por aqui"** com 6 artigos essenciais e 6 modelos grátis do idioma, em texto, com link direto.
   Só usa títulos que já existem.
2. **No artigo, "Mais sobre este assunto"** com 5 artigos vizinhos, além dos relacionados.
3. **Do artigo para o modelo, e do modelo para o artigo:** o diário aponta "Como criar um RDO", e o artigo aponta o modelo.
4. **No rodapé**, os assuntos da Central (15 links), que hoje não aparecem.
5. **Mapas separados por tipo** em cada idioma (início e modelos num, Central em outro). Não apressa o Google, mas mostra no
   Search Console em qual tipo a fila está parada.
6. **Fora do site:** links em perfis das lojas, Instagram e parceiros valem mais que qualquer ajuste. É o que faz o Google ler mais.

### 2.2 PDFs

O PDF e a página do modelo dizem a mesma coisa. O servidor passa a mandar, junto com cada PDF, qual é a página dele
(cabeçalho `Link` com `rel="canonical"`). O PDF continua aberto e o crédito vai para a página, que tem o "Começar grátis". A regra
é gerada no build, para nunca ficar diferente das páginas.

### 2.3 Inglês do Reino Unido, da Austrália e do Canadá

Recomendo **aceitar**. O Google guarda uma versão e, pelo `hreflang`, mostra a cada país o endereço dele. Os 423 não perdem visita.
O que **não** fazer:

- Apontar a canônica para o en-US: tiraria do ar o que hoje funciona.
- Trocar palavras só para parecer diferente.

O que vale a pena, sem risco: texto próprio onde a prática muda de verdade (nome do diário, normas, quem assina, medidas), nos 10
modelos mais procurados. É trabalho de conteúdo, depois da troca.

### 2.4 O que já traz gente

- **`/id-id/bantuan/akses-pro-gratis`** (388 cliques, 27,9 mil impressões). Li a página: ela explica a cortesia dada pela equipe. Quem
  procura "PRO gratis" quer usar sem pagar e não acha isso no começo. Sugestão: uma caixa no alto do artigo com "Quer usar
  sem pagar?", os 30 dias grátis e o "Começar grátis". O título e o endereço **não mudam**, porque é deles que vêm as visitas.
  Vale para o artigo nos 29 idiomas.
- **Modelos grátis em chinês de Taiwan.** Não mexer em título, descrição nem ordem dos itens. São os primeiros da lista do trecho novo
  do início em zh-TW.

### 2.5 Alerta da Hostinger

Ao ler umas 50 páginas seguidas, parte das respostas veio com a tela "Checking your browser before accessing", erro **403** e a
ordem `noindex, nofollow`. Aconteceu com `/robots.txt`, `/black`, `/pt-br/perfil`, um artigo e 6 dos 29 mapas do site.

- **O que é certo:** a proteção contra robôs da rede da Hostinger está ligada e age em leituras seguidas.
- **Resolvido em 23/12/2026:** conferido que o Google não recebe o 403; não há o que mexer. O resto deste item fica como registro.
- **O que não sei:** se ela deixa passar o Google. O normal é deixar. O Search Console não mostra o motivo "bloqueada (403)", o que é
  bom sinal.
- **O risco:** os robôs das IAs (ChatGPT, Claude, Perplexity), que o `robots.txt` libera de propósito, podem estar batendo nela.
- **O que fazer:** no Search Console, abrir Configurações, "Estatísticas de rastreamento", e ver as respostas do `robots.txt` e os
  erros 4xx. No painel da Hostinger, ver o nível de proteção da CDN deste site e liberar os robôs conhecidos. Mudar isso é decisão sua.

## 3. O teste que protege os endereços

Peça nova da etapa 1, antes de qualquer desenho:

1. `ferramentas/paginas/fotografar-no-ar.mjs` lê, devagar, os mapas e as páginas de hoje e grava uma lista: endereço, título,
   descrição, canônica, `hreflang`, tipos de dados estruturados, `noindex`, tamanho do texto e links da página.
2. `ferramentas/paginas/comparar-com-o-ar.mjs` lê o `dist/` novo e compara. O build **para** se:
   - faltar um endereço que não tenha 301 escrito;
   - título, descrição, canônica ou `hreflang` mudar sem estar na lista de mudanças aprovadas;
   - sumir um tipo de dado estruturado;
   - o texto da página cair mais de 5%;
   - um botão perder o `data-conversao`.
3. Depois de publicar, `hospedagem/verificar.mjs` confere no ar, como já faz, e ganha os casos novos (PDF com a canônica, maquete, telas).

## 4. O que está ruim ou atrasado (sugestões, nada foi mudado)

| Achado | Sugestão |
| --- | --- |
| O site não fala da **IA conectada** (Claude, ChatGPT, Gemini e outras), que é do Obra Única e do PRO | Um recurso novo com tela real e link para o artigo que já existe |
| Não fala do **chat de IA no app** nem do **Pedir à IA** | No mesmo trecho. Dizer com clareza que a chave de API é da pessoa e tem custo próprio |
| Não fala do **rascunho de RDO** feito pela IA | Uma frase no diário: a IA prepara, você confere, põe as fotos e publica |
| Não fala de **criar a obra e o cronograma pelo projeto** | Uma frase no cronograma, nos idiomas em que a função existe |
| "Cada um vê o que precisa" não conta que dá para **personalizar pessoa por pessoa**, com o atalho **Sócio** (PRO) | Uma linha embaixo dos quatro papéis |
| Não fala de **ocorrências e lembretes** nem de **arquivar obra** | Entram na faixa de recursos menores |
| Conversão do Google Ads sem rótulo (`ROTULO_CONVERSAO_*` vazio em `tag-google.js`): o clique vira evento, mas o Ads não conta como conversão | Criar as duas conversões no Ads e colar os rótulos, antes de investir em anúncio |
| A imagem que aparece quando alguém manda o link é o logotipo, igual em todos os idiomas | Uma imagem da maquete com o título no idioma (1.200 × 630) |
| Política de conteúdo só avisa, não protege | Ligar depois de uma semana sem aviso no site novo |
| Depoimentos dizem "aprova na hora" e "de 1 hora para 5 minutos" | São de clientes, com autorização. Manter como estão e guardar o comprovante da autorização |

Cada texto novo entra nos 29 idiomas, escrito por idioma, e no `CHECKLIST_IDIOMAS_NOVOS.md`.

## Aprovação

Francis, 23/12/2026, 09h35: gostou da prévia ("muito melhor"), a maquete **não treme mais** no iPhone dele, e aprovou os bonecos,
os aparelhos e os detalhes. Pediu uma coisa a mais, já feita: as maquetes pequenas giram em torno de si mesmas com a rolagem, e a do
fim gira enquanto se monta até a obra pronta.

## 5. Plano da troca, com a volta atrás

| Etapa | O que sai | Só passa se | Volta atrás |
| --- | --- | --- | --- |
| 0. Você aprova a prévia e as escolhas | Decisões anotadas aqui | Seu OK | Nada foi feito |
| 1. Proteção | Foto do site no ar, teste de comparação, contagem dos botões medidos | O teste passa com o site **de hoje** | Só arquivos de teste |
| 2. Base visual | Cores, letras, botões, seletor, janelas, topo, idiomas, rodapé, cookies, atendimento | Testes, 29 idiomas, claro e escuro | Branch própria |
| 3. Início com a maquete | Maquete como arquivo do site, imagem de reserva, telas da 2.0.6 nos 29 idiomas | Nenhum texto coberto em toda a rolagem; limites de desempenho | Branch própria |
| 4. Central, modelos, Termos, conta, 404 | Páginas de leitura no visual novo e as ligações internas da seção 2.1 | Comparação sem falta; marcação dos prints no ponto certo | Branch própria |
| 5. PDFs e textos aprovados | Canônica dos PDFs, sugestões que você aceitar | Verificador na cópia de teste | Branch própria |
| 6. Ensaio | O site inteiro numa cópia de teste fechada para o Google | Você olha no celular; verificador "Tudo certo" | A cópia é apagada |
| 7. Publicação, com o seu sim | Zip e `.htaccess`, com cópia guardada do que está no ar | Verificador no ar; comparação de novo | Subir de volta o zip e o `.htaccess` guardados: cerca de 10 minutos, e nenhum endereço mudou |
| 8. Acompanhamento | Search Console em 3, 7, 14 e 28 dias | Indexadas não caem; as duas páginas que mais trazem gente mantêm a posição | Se cair e não for oscilação, volta o site guardado |

Cuidados na etapa 7: publicar os 29 idiomas de uma vez (metade novo, metade velho confunde o `hreflang`); não publicar junto com mudança
de preço ou da Central; extrair por cima, sem apagar as pastas antes; não apagar os arquivos antigos de `assets/` por alguns dias, porque
quem está com a página aberta ainda pede por eles.

## 6. O que falta para os 29 idiomas

- **Telas:** o teste `test_visual/site_206` (gestao_obras, branch `telas-site-29`) desenha as telas do app a partir do código. **Feito em
  23/12/2026:** as telas dos 29 idiomas estão prontas, claras e escuras, para o celular e o notebook.
- **Letra do título:** a Geologica cobre o alfabeto latino, o grego e o cirílico. Árabe, japonês e as outras escritas usam a Noto, como hoje.
- **Conferência por idioma:** título grande sem palavra cortada (alemão, húngaro e grego são os mais longos).
