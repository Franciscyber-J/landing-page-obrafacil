#!/usr/bin/env python3
"""Troca as telas da página da IA pelas que o app acabou de desenhar.

    python3 ferramentas/telas/telas_da_ia.py <pasta site_ia> [--ligada q07]

A pasta vem da branch ia-telas-site-rapida do gestao_obras (test_visual/site_ia/LEIAME.md): <tela>_<claro|escuro>.png e, na
abertura, alvo_<tela>_<x>_<y>_<largura>_<altura>.png (milésimos da tela), que diz onde o fio laranja chega.
Grava public/telas/pt-BR/ia_*.webp e acerta os alvos em src/ia.js. Se faltar uma tela ou um alvo, não grava nada.
--ligada: o quadro de quadros/ em que o app avisa "Claude conectado" (sem ele, vale a tela assentada).
A ia_permitir não entra: é a página de permitir, que não é do app.
"""
import argparse
import re
import sys
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parents[2]
DESTINO = RAIZ / 'public/telas/pt-BR'
DADOS = RAIZ / 'src/ia.js'
TAMANHO = (786, 1704)
TELAS = ['ia_diario', 'ia_contas', 'ia_cronograma', 'ia_ligar', 'ia_ligada', 'ia_conectada', 'ia_chaves', 'ia_registro',
         'ia_convidados', 'ia_chat']
COM_ALVO = TELAS[:3]

p = argparse.ArgumentParser()
p.add_argument('pasta', type=Path)
p.add_argument('--ligada')
a = p.parse_args()

origens, faltam = {}, []
for tela in TELAS:
    for tema in ('claro', 'escuro'):
        arquivo = a.pasta / f'{tela}_{tema}.png'
        if tela == 'ia_ligada' and a.ligada:
            arquivo = a.pasta / 'quadros' / f'ia_ligada_{a.ligada}_{tema}.png'
        origens[tela, tema] = arquivo
        if not arquivo.is_file():
            faltam.append(str(arquivo))
alvos = {}
for tela in COM_ALVO:
    achados = [re.fullmatch(rf'alvo_{tela}_(-?\d+)_(-?\d+)_(\d+)_(\d+)', f.stem) for f in a.pasta.glob(f'alvo_{tela}_*.png')]
    achados = [m for m in achados if m]
    if len(achados) == 1:
        alvos[tela] = [int(n) / 10 for n in achados[0].groups()]
    else:
        faltam.append(f'alvo_{tela}_*.png')
if faltam:
    sys.exit('Nada foi gravado. Faltam:\n  ' + '\n  '.join(faltam))

texto = DADOS.read_text(encoding='utf-8')
for tela, (x, y, l, alt) in alvos.items():
    texto, n = re.subn(rf"(tela: '{tela}', alvo: )\{{[^}}]*\}}", rf'\1{{ x: {x:g}, y: {y:g}, l: {l:g}, a: {alt:g} }}', texto)
    if n != 1:
        sys.exit(f'Nada foi gravado. {tela} não está em src/ia.js')
for (tela, tema), arquivo in origens.items():
    imagem = Image.open(arquivo).convert('RGB').resize(TAMANHO, Image.LANCZOS)
    imagem.save(DESTINO / f'{tela}_{tema}.webp', quality=86, method=6)
DADOS.write_text(texto, encoding='utf-8')
print(f'{len(origens)} telas trocadas e {len(alvos)} alvos: {alvos}')
