"""Telas do app para o site: das gravadas pelo teste do gestao_obras (test_visual/site_206) para public/telas, em webp.

  python3 ferramentas/telas/telas.py <pasta site_206 gravada pelo teste> [idioma ...]

Troca as telas dos idiomas que estiverem na pasta (todas de uma vez: os dois temas, celular e notebook). A lista e os
tamanhos são os de src/telas.js; o teste src/telas.test.js confere. Precisa do Pillow."""
import os, re, sys
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
FONTE = open(os.path.join(RAIZ, 'src', 'telas.js'), encoding='utf8').read()
lista = lambda nome: re.findall(r"'([^']+)'", re.search(rf'export const {nome} = \[([^\]]*)\]', FONTE).group(1))
numero = lambda nome: int(re.search(rf'export const {nome} = (\d+)', FONTE).group(1))
GRUPOS = [(lista('TELAS'), (numero('LARGURA_DA_TELA'), numero('ALTURA_DA_TELA'))), (lista('TELAS_LARGAS'), (numero('LARGURA_LARGA'), numero('ALTURA_LARGA')))]

origem = sys.argv[1]
total = 0
for idioma in sys.argv[2:] or sorted(os.listdir(origem)):
    destino = os.path.join(RAIZ, 'public', 'telas', idioma)
    os.makedirs(destino, exist_ok=True)
    for velho in os.listdir(destino):
        os.remove(os.path.join(destino, velho))
    for nomes, tamanho in GRUPOS:
        for nome in nomes:
            for tema in lista('TEMAS_DA_TELA'):
                tela = Image.open(f'{origem}/{idioma}/{nome}_{tema}.png').convert('RGB')
                if tela.size != tamanho:
                    tela = tela.resize(tamanho, Image.LANCZOS)
                saida = os.path.join(destino, f'{nome}_{tema}.webp')
                tela.save(saida, quality=78, method=6)
                total += os.path.getsize(saida)
    print(idioma, flush=True)
print(total // 1024, 'KB')
