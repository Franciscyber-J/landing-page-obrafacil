# Telas do app no site: como refazer os 29 idiomas numa rodada

O site mostra telas inteiras do app, desenhadas pelo próprio código dele (gestao_obras, `test_visual/site_206`, branch
`telas-site-29`). Quando o visual do app muda na `main` do gestao_obras, refazer tudo leva uns 45 minutos de fila e 10 de conferência.

1. **Trazer a `main` para a branch das telas** (gestao_obras). A branch tem dois ajustes no app só para as telas saírem certas e
   **nunca vai para a `main`**:
   ```
   git fetch origin
   git switch telas-site-29
   git merge origin/main
   ```
   Conflito só é esperado em `cronograma_futurista_tab.dart` e `financeiro_filtros.dart`: fica a versão da `main` e, por cima, o
   ajuste (sem o `Flexible` do medidor; a letra Inter no filtro), se a `main` ainda não tiver resolvido. Depois `git push`.
2. **Rodar tudo:** fila, arquivo `NNNN_telas_site29.txt` com `telas-site-29`. Sem o `so.json`, saem os 29 idiomas. No
   `telas_telas-site-29.log`: `telas saida 0` e nenhum `[E]`; as linhas `AVISO` dizem o que olhar.
   Só uma parte: `test_visual/site_206/so.json` com `{"*": ["resumo"], "ko-KR": ["folha"]}` numa branch de passagem.
3. **Trazer as imagens:** `D:\Downloads\000_claude\telas\telas-site-29\site_206\<idioma>`, 66 por idioma.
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
