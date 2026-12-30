# Publicar o site novo ("A maquete"): passo a passo

Escrito em 23/12/2026. **Nada disto foi executado.** O Francis autorizou a publicação em 23/12, 10h50 ("Faz o site completo, publica,
e me avisa"). Quem executa é o Claude da conversa principal, pela fila do computador dele. Pastas citadas: `F` = `D:\Downloads\000_claude`.

O que está no ar hoje: commit `f23c519`, pacote `D:\Projetos\pacotes_site\site_obrafacil_2026-12-19_f23c519.zip`. O retrato dos
endereços (`ferramentas/paginas/retrato/no-ar.json.br`) saiu **desse pacote** e bate com o sitemap publicado: 7.199 de 7.199.
O `.htaccess` da raiz **não muda** nesta troca (a CSP, os cabeçalhos e os redirecionamentos já servem ao site novo, conferido com a
CSP ligada de verdade). O que entra é um `.htaccess` pequeno dentro de `assets/`: 1 ano de cache para os arquivos com código no nome.

**Atenção ao envio.** Em 23/12 a conferência arquivo por arquivo achou **7 páginas em branco no ar** (resposta 200 com 0 letras, modelos
grátis em indonésio), embora o envio de 19/12 tenha terminado com `RESULTADO: tudo enviado`. Por isso cada etapa agora termina com o
`no-ar.mjs`, que baixa tudo de volta e compara com o pacote. O log do envio sozinho não basta.

## 1. Antes

1. As telas do app já estão prontas para hoje: visual novo, sem o "Pedir à IA" (só existe na 2.0.6; as lojas têm a 2.0.5). No
   lançamento da 2.0.6 elas são refeitas (`docs/site/TELAS_DO_APP.md`). Não é preciso esperar.
2. Ensaio verde (não publica): fila, arquivo `NNNN_site_ensaio.txt` com `site-maquete`. O `F\site_pacote.log` termina com
   `pacote saida 0`. O pacote sai em `D:\Projetos\pacotes_site_teste`.
3. Conferir que o commit do ensaio é o topo da `site-maquete`. O pacote do ensaio e o da `main` saem do mesmo commit depois do passo 4:
   se for preciso ganhar tempo, o do ensaio serve, com o log dele conferido como no item 2.2.
4. Juntar por avanço direto (a `site-maquete` já parte da `main` e traz a `site-gestor-e-icone`):
   ```
   git fetch origin
   git switch main
   git merge --ff-only origin/main
   git merge --ff-only origin/site-maquete
   git push origin main
   ```
   Se o avanço direto não for possível, alguém mexeu na `main`: parar, trazer a `main` para a `site-maquete`, repetir o ensaio.

## 2. Gerar o pacote

1. Fila: arquivo `NNNN_site_main.txt` com `main`. Leva uns 10 minutos (`npm ci`, testes, lint, build lendo o Firestore, pacote).
2. No `F\site_pacote.log`, conferir as seis linhas:
   - `=== commit A / origin/main A` (os dois iguais);
   - `=== test saida 0`, `=== lint saida 0`, `=== build saida 0`, `=== pacote saida 0`;
   - `Atendimento: número do WhatsApp e grupos de países gravados nas páginas.` Se aparecer `AVISO: páginas sem o número`,
     **não publicar**: gerar de novo (a leitura falhou e o site leria o Google antes do aceite);
   - `Páginas prontas: ...` com `inicio 29`, `modelo 812`, `legal 58`, `ajuda 29` e pelo menos `artigo 5778`;
   - `Nada a apagar no servidor` ou a lista `_apagar.txt`.
3. Endereços contra o site no ar (na pasta `D:\Projetos\landing_page_claude`):
   ```
   node ferramentas/paginas/retrato.mjs no-ar
   node ferramentas/paginas/retrato.mjs comparar
   ```
   O primeiro tem de dar `diferenças: 0` (o retrato é mesmo o do site publicado). O segundo, `nenhum endereço ... perdido`.
   Para a prova completa, página por página (uns 10 minutos, só leitura): `retrato.mjs copiar-ar F\ar.json.br`,
   `retrato.mjs comparar dist F\ar.json.br` e `retrato.mjs textos dist F\ar.json.br` (frases que saíram do lugar).
   Qualquer outra coisa: não publicar e olhar a lista. Artigo da Central publicado ou mudado depois de 19/12 aparece em "Páginas
   novas" ou como título/descrição mudados: é o único tipo de diferença aceitável, conferido um a um.
4. Separar as duas etapas (na mesma pasta):
   ```
   node ferramentas/pacote/etapas.mjs D:\Projetos\pacotes_site\site_obrafacil_<data>_<commit>.zip F\obrafacil_publicar\etapas_<commit>
   ```
   Tem de terminar com `Etapas prontas: tudo o que as páginas pedem está na primeira.`

## 3. Cópia do que está no ar (a volta)

1. O pacote de 19/12 (acima) **é** o site no ar: conferir que o arquivo está lá, com 192.528.317 bytes.
2. Preparar a volta já separada, para não perder tempo se precisar:
   ```
   node ferramentas/pacote/etapas.mjs D:\Projetos\pacotes_site\site_obrafacil_2026-12-19_f23c519.zip F\obrafacil_publicar\volta_f23c519
   ```
3. O `.htaccess` da raiz não é enviado, então não há o que guardar dele.

## 4. Enviar (site no ar o tempo todo, em duas etapas)

Token do Gerenciador de Arquivos: gerado pelo conector na hora e gravado em `F\expertbr_troca\token.json` (vale menos de 2 h).

1. **Primeira etapa, só soma arquivos** (ninguém percebe): pôr a pasta `etapas_<commit>\1_arquivos` como
   `F\obrafacil_publicar\dist` (renomear) e a fila `NNNN_hostinger_of-enviar.txt` com `of-enviar`. O
   `F\expertbr_troca\troca_of-enviar.log` termina com `RESULTADO: tudo enviado`. Com falhas: repetir antes de seguir.
2. Conferir a primeira etapa **sem abrir o site** (30/12/2026): fila com `site-tamanhos-<commit>`, que lê a área de arquivos da
   Hostinger e compara o tamanho de todos os arquivos do pacote. Depois, a amostra no ar (120 arquivos, um por vez, 3 minutos):
   ```
   node ferramentas/pacote/no-ar.mjs <zip> 1_arquivos F\obrafacil_publicar\faltam_1
   ```
   **Nunca baixar o site inteiro de uma vez:** em 30/12/2026, 6 pedidos ao mesmo tempo em 7.930 páginas fizeram a Hostinger pôr uma
   verificação na frente do site por uma hora. Com `PAROU: a Hostinger está limitando o site`, não repetir até o limite sair.
   Tem de terminar com `No ar igual ao pacote`. Se faltar algum, a pasta `faltam_1` sai pronta: enviar só ela (como `dist`) e repetir.
   **Não passar à segunda etapa com arquivo faltando.** `imagem(ns) recomprimida(s) pelo servidor` é normal (PNG da Hostinger).
3. **Segunda etapa, a troca** (perto de 1 minuto): renomear a `dist` de volta para `1_arquivos`, pôr `2_paginas` como `dist` e a
   fila de novo com `of-enviar`. Todos os idiomas de uma vez.
4. Se o `_apagar.txt` tiver linhas (não é esperado): copiar para `F\obrafacil_publicar\apagar.txt` e a fila com `of-limpar`.
5. Não apagar nada mais. Os arquivos antigos (`assets/`, `telas/<idioma>/<nome>.webp`) ficam: quem está com a página aberta ainda
   os pede, e a volta precisa deles.

## 5. Conferir no ar

1. `node ferramentas/pacote/no-ar.mjs <zip> 2_paginas F\obrafacil_publicar\faltam_2`: `No ar igual ao pacote`. Se faltar página, enviar
   a pasta `faltam_2` (como `dist`) na hora e repetir. Antes dela, `site-tamanhos-<commit>`: é a que pega página em branco em qualquer das 7.930.
2. Fila com `of-conferir` (o verificador já é o do site novo: medição só depois do aceite, arquivos das 29 páginas iniciais, cache de
   `assets/`, `/black`, modelos): o `F\expertbr_troca\troca_of-conferir.log` termina com `Tudo certo.`
3. `node ferramentas/paginas/retrato.mjs no-ar`: `no ar e fora do retrato` só com artigos novos; nenhum `no retrato e fora do ar`.
4. No navegador, com a memória limpa (janela anônima):
   - antes de tocar no aviso de cookies, a rede só tem o próprio site (nada de `googletagmanager`, `google-analytics` nem
     `firestore`); depois de Aceitar, a tag do Google entra; em "Cookies" no rodapé, Recusar tira;
   - `/pt-br/`, `/en-us/`, `/ar-sa/` e `/ja-jp/`: a maquete sobe, as pequenas giram ao rolar, a do fim se monta até
     a obra pronta, "Começar grátis", troca de idioma, claro e escuro;
   - **prints da Central** (a rede daqui não abre o Storage, então só dá para ver no ar ou no computador):
     `/pt-br/ajuda/assinar-rdo` e o mesmo artigo em `ar-sa` e `ja-jp`, no celular e no computador. O print enche a moldura, a
     marcação (seta e contorno) cai no lugar certo e o canto do print não passa do canto do aparelho;
   - WhatsApp do botão flutuante com o número certo; em `/fr-fr/`, a conversa com o Max abre e responde;
   - `/black` no computador (no celular ele leva à loja, como hoje);
   - Termos e Política abrem e o link "Cookies" funciona;
   - uma compra até a tela da Stripe, sem pagar: os botões dos três planos, no mensal e no anual.
5. No iPhone do Francis: rolar a página inicial inteira, devagar e rápido, descendo e subindo. As maquetes giram sem tremer.

## 6. Voltar atrás (perto de 1 minuto)

Os arquivos antigos continuam no servidor. Basta mandar as páginas antigas por cima: renomear `volta_f23c519\2_paginas` para
`F\obrafacil_publicar\dist`, fila com `of-enviar`, depois `node ferramentas/pacote/no-ar.mjs <zip de 19/12> 2_paginas` (o `of-conferir` novo acusa o site antigo, é
esperado). Nenhum endereço muda. Os artigos novos da Central, se houver,
continuam abrindo com a página nova até a próxima geração.

## 7. Depois

1. Search Console: reenviar `/sitemap.xml`; "Testar URL publicado" em `/pt-br/`, `/en-us/help` e um artigo. Olhar em 3, 7, 14 e 28
   dias: as indexadas não caem e as duas páginas que mais trazem gente mantêm a posição.
2. Colar um link do site no WhatsApp: aparece a imagem nova, no idioma do link.
3. Medição: os números de visita e de conversão **vão cair**, porque só conta quem aceita. Não é queda de gente. Anotar a data.
4. Conferido no ar, apagar as pastas `etapas_<commit>` e `volta_f23c519` e os pacotes velhos (regra do Francis de 10/12/2026),
   guardando o pacote de 19/12 até a conferência dos 14 dias.
5. Em 14 dias, apagar do servidor as telas antigas (`telas/<idioma>/<nome>.webp` sem `_claro` ou `_escuro`) e os `assets/` que
   nenhuma página pede mais, com o "sim".
