# Telas do app no site: como refazer os 29 idiomas numa rodada

O site mostra telas inteiras do app, desenhadas pelo próprio código dele (gestao_obras, `test_visual/site_206`). Quando o visual do
app muda na `main` do gestao_obras, refazer tudo leva uns 30 minutos de fila e 10 de conferência.

## O que está no site hoje (23/12/2026)

Visual novo da 2.0.6, **sem o "Pedir à IA"** (o botão do brilho na capa da obra e o primeiro item do menu), porque as lojas têm a
2.0.5 e essa função ainda não existe para ninguém. Saíram da branch de passagem `telas-site-205` do gestao_obras (nunca juntar: ela
tira o botão só para gravar). Conferido tela por tela: tudo o mais que aparece já existe na 2.0.5. O texto do site não cita função
da 2.0.6, então não há chave para ligar no dia: **o que muda no lançamento são só as imagens**.

## No lançamento da 2.0.6

Refazer tudo com as telas redesenhadas (folha de pagamento, Nova obra, Almoxarifado, Suprimentos, Ocorrências, Portal, cor do plano
pago) e com o "Pedir à IA" de volta. Só publicar as imagens **depois** de a 2.0.6 estar nas lojas.

A branch pronta para a rodada dos botões novos é a **`telas-site-botoes`** (23/12/2026): é a `telas-site-29` já junta com a
`botoes-das-folhas` (2.0.6+56). Ela não muda nada em `lib/`, só acrescenta o teste, e **não precisa ir para a `main`**.

1. **Trazer a `main`** (com a `botoes-das-folhas`, a `folha-nova` e as levas das telas da 1.0 já nela):
   ```
   git fetch origin
   git switch telas-site-botoes
   git merge origin/main
   git diff --stat origin/main -- lib
   git push
   ```
   O `diff` tem de sair vazio: as telas são as do app da `main`, sem retoque.
2. **Rodar tudo:** fila, arquivo `NNNN_telas_sitebotoes.txt` com `telas-site-botoes`. Sem o `so.json`, saem os 29 idiomas. No
   `telas_telas-site-botoes.log`: `telas saida 0` e nenhum `[E]`; as linhas `AVISO` dizem o que olhar.
   Só uma parte: `test_visual/site_206/so.json` com `{"*": ["resumo"], "ko-KR": ["folha"]}` numa branch de passagem.
3. **Trazer as imagens:** `D:\Downloads\000_claude\telas\telas-site-botoes\site_206\<idioma>`, 66 por idioma.
4. **Pôr no site** (na branch do site):
   ```
   python3 ferramentas/telas/telas.py <pasta site_206>
   node ferramentas/compartilhar/gerar.mjs
   npm test
   ```
   O primeiro troca `public/telas` inteira (as que o site usa, em webp); o segundo refaz a imagem do link de cada idioma.
5. **Olhar antes de gravar:** `portal_pisos` com a etapa dos pisos à vista; botões novos em `rdo_dia`, `folha`, `portal`,
   `pc_novo_rdo` e `pc_folha`; árabe e hebraico espelhados; coreano, japonês, chinês, hindi e tailandês sem quadradinhos.
6. **Depois que o site estiver no ar**, tela trocada com o mesmo nome demora até 7 dias para chegar a quem já visitou (a Hostinger
   guarda as imagens esse tempo). Na primeira publicação do site novo isso não acontece: os nomes são todos novos.
