"""Telas do app para a prévia: corta a barra de status (47 pontos a 2x) e reduz para 720 x 1515, como as de public/telas.
  python3 gerador/telas.py <pasta site_206 que o teste do gestao_obras grava (branch prints-site-206)>"""
import os, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../telas')
USADAS = ['etapas', 'rdo', 'rdo_alto', 'assinatura', 'checklist', 'financeiro', 'equipe', 'portal', 'diario']
t = 0
for lingua in sorted(os.listdir(sys.argv[1])):
    os.makedirs(f'{R}/{lingua}', exist_ok=True)
    for a in os.listdir(f'{R}/{lingua}'): os.remove(f'{R}/{lingua}/{a}')
    for n in USADAS:
        for tema in ('claro', 'escuro'):
            i = Image.open(f'{sys.argv[1]}/{lingua}/{n}_{tema}.png').convert('RGB')
            s = f'{R}/{lingua}/{n}_{tema}.webp'
            i.crop((0, 94, i.width, i.height)).resize((720, 1515), Image.LANCZOS).save(s, quality=80, method=6); t += os.path.getsize(s)
print(t // 1024, 'KB')
