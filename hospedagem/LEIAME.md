# Hospedagem (Hostinger) — appobrafacil.expertbr.com

A pasta `public_html/appobrafacil` tem só o **site**: o conteúdo de `dist/` que o `npm run build` gera (páginas
prontas de cada idioma, `index.html`, `assets/`, imagens, `fontes/`, `robots.txt`, `sitemap.xml` e os
`sitemap-<idioma>.xml`, `llms.txt`, a página "não encontrada" de cada idioma em `404/` e o `.htaccess` de cada pasta de
idioma), mais a pasta
`download/` (instalador do Windows, enviado à parte) e o `.htaccess` desta pasta. O WordPress foi desligado: as
páginas que ele servia estão no site, em cada idioma, e os endereços antigos levam a elas.

| Arquivo aqui | Vai para |
| --- | --- |
| `.htaccess` | `public_html/appobrafacil/.htaccess` (substitui o atual inteiro) |
| `verificar.mjs` | não vai para o servidor: roda no computador e confere o site no ar |

O `.htaccess` de cada pasta de idioma (`pt-br/.htaccess`, `ja-jp/.htaccess`...) não fica aqui: o build grava em
`dist/` junto com as páginas e ele vai no zip (ver "Endereço que não existe", abaixo).

## Páginas prontas (Google e buscadores com IA)

O build grava uma página de verdade para cada endereço público, em cada idioma, com o texto já dentro do HTML
(`ferramentas/paginas/gerar.mjs`): início, Central de Ajuda (início, assuntos e artigos), Termos, Política,
Suporte, Perfil e volta do pagamento. Robôs que não rodam JavaScript (GPTBot, ClaudeBot, PerplexityBot) leem
tudo; o Google lê na hora, sem esperar a fila de renderização. Cada página tem título, descrição, `canonical`,
`hreflang` dos 29 idiomas e `x-default`, Open Graph e dados estruturados (aplicativo com os preços do país,
empresa, site, perguntas frequentes, trilha nos artigos). O site, ao abrir, "hidrata" a página (liga os botões)
sem desenhar de novo.

| Endereço | Arquivo no servidor |
| --- | --- |
| `/pt-br/` | `pt-br/index.html` |
| `/pt-br/ajuda` | `pt-br/ajuda.html` |
| `/pt-br/ajuda/criar-rdo` | `pt-br/ajuda/criar-rdo.html` |
| `/pt-br/termos-de-uso` | `pt-br/termos-de-uso.html` |

O `.htaccess` entrega o `.html` sem mudar o endereço. Endereço que não tem página pronta responde 404 (abaixo).

## Endereço que não existe: 404 de verdade (07/12/2026)

O Search Console listava centenas de endereços com "Erro soft 404" e "Cópia, o Google e o usuário selecionaram uma
página canônica diferente": todo endereço que não existia dentro de um idioma respondia **200** com o `index.html`
vazio (título "ObraFácil", sem canonical, sem texto). Muitos eram endereços antigos da Central: o caminho do idioma com
o id do artigo em português (`/fr-fr/aide/pagamentos-e-reembolso`, `/zh-tw/說明/cancelar-assinatura`), de antes de os
endereços serem traduzidos. Agora:

| Pedido | Resposta |
| --- | --- |
| Página pronta ou arquivo | 200, como antes |
| Artigo da Central pelo id, no idioma (`/es-es/ayuda/abrir-chamado`) | **301** para o endereço do artigo no idioma (`/es-es/ayuda/abrir-ticket-de-soporte`), com o `?utm_...` |
| Assunto da Central pelo id (`/fr-fr/aide/sujet/primeiros-passos`) | **301** para o endereço do assunto no idioma |
| Artigo publicado em outro idioma e não neste, pelo id (`/fr-fr/aide/estimativa-cub`) | **410**, com o site no corpo (leva ao início da Central), como os do CUB de `src/ajuda/antigos.js` |
| Qualquer outro endereço de um idioma (`/pt-br/nao-existe`, `/pt-br/ajuda/assunto`) | **404** com a página "não encontrada" do idioma |
| Endereço sem idioma que não existe (`/qualquer-coisa`, `/zz-zz/x`) | **404** com a página "não encontrada" em inglês; o site, ao abrir, mostra no idioma da pessoa |

Como funciona:

- **Página "não encontrada"** de cada idioma, gravada pelo build em `404/<idioma>.html` (fora das pastas dos idiomas:
  dentro delas a regra das páginas prontas a entregaria com 200 em `/pt-br/404`). Texto nativo nos 29 idiomas (chaves
  `naoEncontrado.*`), `noindex`, sem canonical nem hreflang, com os links para o início e a Central do idioma
  (`src/components/PaginaNaoEncontrada.jsx`).
- **`.htaccess` de cada pasta de idioma** (`dist/<idioma>/.htaccess`, gerado por `ferramentas/paginas/servidor.mjs` a
  partir dos artigos publicados que o build lê): `ErrorDocument 404 /404/<idioma>.html`, um `Redirect 301` por artigo
  e assunto cujo id é diferente do endereço no idioma (~200 por idioma, ~5.900 nos 29) e um `Redirect gone` (410) por
  artigo que não existe no idioma. Não tem regra do `mod_rewrite` (uma regra de reescrita ali faria o servidor
  ignorar as da raiz naquela pasta): as regras da raiz rodam antes e só o que nenhuma delas atende chega a ele.
  Por que ali e não na raiz: o Apache lê o `.htaccess` a cada pedido; com os 5.900 endereços na raiz, todo pedido do
  site (imagens e scripts também) leria uns 800 KB. Na pasta do idioma, só os pedidos daquele idioma leem o dele
  (de 6 a 80 KB), e o `Redirect` compara texto, sem montar expressão regular. E como vai no zip com as páginas, as
  regras nunca ficam diferentes das páginas publicadas. O build confere: 301 só para página pronta, nenhuma regra num
  endereço que é página nem no começo do endereço de uma página.
- **Na raiz** (`hospedagem/.htaccess`): `ErrorDocument 404 /404/en-us.html` (endereços sem idioma) e, no bloco gerado,
  a regra 9: pasta sem página dentro de um idioma responde 404 (sem ela, 403). Nada mais abre o `index.html` com 200.
  Os cabeçalhos do `.html` (sem cache e a política de conteúdo) são `Header always`, para valer também no 404 e no 410.
- **No navegador** (`src/naoEncontrado.js`): a página "não encontrada" é hidratada igual ao HTML e, depois de abrir,
  leva ao lugar certo quem chegou por um endereço que o site conhece e o servidor não: palavra de outro idioma ou
  outra grafia (`/en-us/ajuda` → `/en-us/help`) e artigo ou assunto da Central publicado depois do último build (a
  página aparece ali mesmo, lida da Central como antes). O Google recebe o 404 até o próximo build trazer a página.

Fica de fora, de propósito: os artigos em en-GB, en-AU e en-CA continuam aparecendo em "Cópia, o Google e o usuário
selecionaram uma página canônica diferente". O texto deles é quase igual ao do en-US e o Google guarda um só; o
canonical (cada página aponta para si) e o hreflang (as 29 versões) estão certos, e pelo hreflang ele mostra a cada
país o endereço dele. É escolha do Google, não erro do site (conferido em 07/12/2026).

Testado num Apache 2.4.58 com o `.htaccess` da raiz e os das pastas (o verificador inteiro passou contra essa cópia).
A Hostinger usa LiteSpeed, que lê os mesmos arquivos; o verificador confere no ar o que ele responde de verdade.

## Um endereço só para cada página

O Search Console avisava "Cópia, o Google e o usuário selecionaram uma página canônica diferente". As causas eram
endereços diferentes com a mesma página: `/` e `/pt-br/`, com e sem barra no fim, maiúsculas, os endereços antigos
do WordPress abrindo o site com 200, e os Termos com `canonical` sem barra num endereço que o servidor mandava para
o com barra. Agora:

| Pedido | Resposta |
| --- | --- |
| `/` | 302 para a página inicial no idioma do navegador (sem idioma conhecido, inglês). 302 porque o destino muda conforme quem abre; a raiz é a `x-default` do `hreflang` |
| `/index.html`, `/pt-br/index.html`, `/pt-br/ajuda.html` | 301 para `/`, `/pt-br/`, `/pt-br/ajuda` |
| `/PT-BR/...` | 301 para `/pt-br/...` |
| `/pt-br` | 301 para `/pt-br/` (só a página inicial do idioma tem barra no fim) |
| `/pt-br/ajuda/`, `/pt-br/termos-de-uso/` | 301 para o mesmo endereço sem a barra |
| `/ajuda`, `/ajuda/pt-BR/criar-rdo` | 301 para `/pt-br/ajuda`, `/pt-br/ajuda/criar-rdo` |

## Endereços antigos do WordPress

Estão no app, nas lojas, nas sessões de pagamento da Stripe, num Payment Link e em e-mails já enviados, e não
podem mudar. Todos respondem **301** para a página no idioma do navegador (cabeçalho `Accept-Language`, mesma
escolha do site). Sem cabeçalho de idioma nenhum (robôs: o Google não manda), **pt-BR**: eram páginas em português
e o 301 passa o histórico delas para a página nova. Com idioma, mas nenhum dos 8 do site (alemão, `*`...),
**inglês**, como na raiz. A resposta não fica guardada (`Cache-Control: no-cache`,
`Vary: Accept-Language`), então cada pessoa cai no idioma dela.

| Endereço antigo | Quem usa | Vai para (exemplo sem cabeçalho de idioma) |
| --- | --- | --- |
| `/termos-de-uso/`, `/politicas-de-privacidade/` | App Store, Google Play, app | `/pt-br/termos-de-uso`, `/pt-br/politica-de-privacidade` |
| `/primeiros-passos` | volta do PRO pago pelo site, prêmio do Primeiros passos, Payment Link | `/pt-br/pagamento-confirmado/pro` |
| `/pagamento-ok/` | volta do Acesso Cliente da obra | `/pt-br/pagamento-confirmado/acesso-cliente` |
| `/pacote-downloads-extras/` | volta do pacote de downloads extras | `/pt-br/pagamento-confirmado/downloads-extras` |
| `/expansao-20gb-ok/` | volta da expansão de +20 GB | `/pt-br/pagamento-confirmado/mais-20-gb` |
| `/perfil` | e-mails de pagamento não processado | `/pt-br/perfil` |
| `/suporte/` | rodapé do site, links antigos | `/pt-br/suporte` |

Com e sem barra no fim, maiúsculas ou não. Na volta do pagamento e no `/perfil`, o que vem depois do `?` é
descartado (pode ser o identificador da sessão da Stripe); no Suporte e nos Termos, o `?utm_...` segue. As páginas
de pagamento e do Perfil têm `noindex` (não vão para o Google nem para o sitemap); o Suporte vai.

As regras de endereço (idiomas, antigos, barra no fim, páginas prontas e o site) ficam no bloco
`ENDEREÇOS POR IDIOMA` do `.htaccess`, gerado por `npm run htaccess` a partir de `src/i18n/registro.js` e de
`ferramentas/hospedagem/htaccess.mjs`. Pasta sem página pedida sem barra responde 404 com a página
"não encontrada" (sem vaivém de redirecionamento). Idioma novo: rode `npm run htaccess` e envie o `.htaccess` (o `npm test` avisa se o bloco
estiver desatualizado).

## Central de Ajuda: endereços que mudaram na 2.0 (02/11/2026)

Gerados de `src/ajuda/antigos.js` (o build confere a lista contra o que foi publicado; o verificador, no ar).

| Antes | Agora | Por quê |
| --- | --- | --- |
| `/<idioma>/help/topic/calculators-and-estimates` (en-US, en-GB, en-AU, en-CA) | 301 para `.../topic/calculators` | o módulo passou a se chamar "Calculators" (sem a estimativa pelo CUB) |
| `/pt-pt/ajuda/assunto/calculadoras-e-estimativas`, `/es-es/` e `/es-mx/ayuda/tema/calculadoras-y-estimaciones` | 301 para `.../calculadoras` | idem |
| `/es-es/ayuda/tema/reportes-diarios` | 301 para `/es-es/ayuda/tema/partes-diarios` | o diário passou a "Partes diarios" no espanhol da Espanha |
| Os 7 artigos do CUB e do cronograma automático nos 7 idiomas de antes (ex.: `/en-us/help/cub-cost-estimate`, `/es-mx/ayuda/estimacion-cub`, `/pt-pt/ajuda/o-que-e-o-cub`), pelo endereço e pelo id | 410 (o site leva ao início da Central do idioma) | a ferramenta só existe no Brasil; os artigos ficaram só no pt-BR |

O pt-BR não muda: os 7 artigos e o assunto "Calculadoras e estimativas" continuam lá.

## robots.txt, sitemap.xml e llms.txt

Gerados no build, na raiz do site:

- `robots.txt`: libera tudo para todos, com linhas próprias para Googlebot, Google-Extended, Bingbot, GPTBot,
  OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot e Perplexity-User, e aponta
  o sitemap. Nada é bloqueado: as páginas que não devem aparecer (pagamento, Perfil) têm `noindex` na própria
  página, e o robô precisa abri-las para ver o aviso.
- `sitemap.xml`: o índice dos sitemaps, um por idioma (`sitemap-pt-br.xml`, `sitemap-ja-jp.xml`...), com todas as
  páginas públicas, as versões de cada idioma (`hreflang`) e a data da última mudança (artigos: data da publicação
  no Firestore). Um arquivo só passaria de 28 MB com os 29 idiomas (cada endereço lista as 29 versões) e chegaria ao
  limite do Google (50 MB) com uns 300 artigos; por idioma, cada um fica perto de 1 MB. O endereço no Search Console
  e no `robots.txt` continua `/sitemap.xml`.
- `llms.txt`: resumo do ObraFácil para os assistentes de IA (o que é, para quem, recursos, plataformas, planos e
  preços de cada idioma, páginas principais, Central, Termos, Política e contato), em inglês e português.

## O que o `.htaccess` faz

- **Páginas prontas** entregues sem o `.html` e sem barra no fim; endereço que não existe responde 404 com a página
  "não encontrada" do idioma (tabela acima).
- **Um endereço só por página** e **endereços antigos** (tabelas acima).
- **Cabeçalhos de segurança** em tudo: HTTPS obrigatório no navegador (HSTS), proibição de abrir o site dentro de
  outro site, `nosniff`, política de referência e de permissões; esconde a versão do PHP.
- **Política de conteúdo (CSP) em modo de teste**: só avisa no console do navegador, não bloqueia nada. Depois de
  conferir que o site, o Google Ads e a Central funcionam sem aviso, troque `Content-Security-Policy-Report-Only`
  por `Content-Security-Policy`.
  A conversa com o Max (`src/atendimento/LEIAME.md`) acrescenta só o necessário: no `connect-src`,
  `identitytoolkit.googleapis.com` e `securetoken.googleapis.com` (login anônimo), a function
  (`us-central1-gestao-obras-app-8342c.cloudfunctions.net`) e o App Check (`content-firebaseappcheck.googleapis.com`);
  no `script-src`, `www.gstatic.com/recaptcha/` (o `enterprise.js` vem de `www.google.com`, já liberado); no
  `frame-src`, `www.google.com/recaptcha/` e `recaptcha.google.com/recaptcha/` (o quadro invisível do reCAPTCHA). Os
  grupos de países e o número do WhatsApp vêm do `firestore.googleapis.com`, que já era liberado. O verificador
  confere cada um.
- Páginas `.html`, `robots.txt`, os sitemaps e `llms.txt` sem cache longo, para cada build aparecer na hora.
- **Central de Ajuda, endereços que mudaram** (`src/ajuda/antigos.js`): assunto com nome novo responde 301 para o
  endereço novo; artigo que saiu de um idioma (ferramenta só do Brasil) responde 410, com o site no corpo
  (`ErrorDocument 410 /index.html`), que leva ao início da Central do idioma. Tabela abaixo.
- Bloqueia arquivos de backup e de log; sem lista de pastas e sem "adivinhar" arquivo parecido (`-Indexes -MultiViews`).
- O verificador também confere o logo dos e-mails, o instalador do Windows, a política de conteúdo e que o
  WordPress não responde mais (`/wp-login.php` 404).

## Como aplicar (Gerenciador de Arquivos da Hostinger)

Passo a passo completo na skill `publicar-site` (`.claude/skills/publicar-site/SKILL.md`). Em resumo, nesta ordem:

1. Baixe o `.htaccess` atual de `public_html/appobrafacil` para o seu computador (fora da pasta do projeto). É a
   volta: se algo der errado, é só subir ele de volta.
2. Envie o zip do `npm run pacote` e extraia **por cima** do que está lá, sem apagar as pastas dos idiomas antes
   (apagar antes deixa o site minutos sem páginas prontas, e o Google lê o site vazio). Depois apague só os arquivos
   listados em `site_obrafacil_<data>_<commit>_apagar.txt` (gravado ao lado do zip; quase sempre "Nada a apagar").
   O zip traz também o `.htaccess` de cada pasta de idioma e a pasta `404/` (não apagar).
3. **Por último**, suba o `.htaccess` desta pasta, substituindo o atual.
4. No computador, na pasta `landing_page`: `node hospedagem/verificar.mjs`. Tem que terminar com "Tudo certo.".

Se o site der erro 500 depois do passo 2: suba de volta o backup do passo 1 e mande a mensagem de erro para o Claude.
Se der erro 500 só dentro de um idioma (o `.htaccess` da pasta dele), o resto do site continua: mande a mensagem para o
Claude.

O `.htaccess` foi testado num Apache 2.4 com as mesmas regras. A Hostinger usa LiteSpeed, que lê o mesmo arquivo;
o verificador confere no ar o que o LiteSpeed responde de verdade.
