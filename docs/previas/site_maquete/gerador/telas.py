"""Telas do app para a prévia: o celular inteiro (786 x 1704) e o notebook (1920 x 1200), em webp.
  python3 gerador/telas.py <pasta site_206 que o teste do gestao_obras grava (branch prints-site-206)>"""
import os, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../telas')
CELULAR = ['etapas', 'rdo_dia', 'rdo', 'rdo_alto', 'assinatura', 'checklist', 'financeiro', 'equipe', 'folha', 'resumo', 'portal', 'portal_pisos', 'papel_engenheiro', 'papel_equipe', 'diario']
NOTEBOOK = ['pc_etapas', 'pc_checklists', 'pc_financeiro', 'pc_novo_rdo', 'pc_folha', 'pc_resumo', 'pc_engenheiro', 'pc_equipe', 'pc_portal']
t = 0
for lingua in sorted(os.listdir(sys.argv[1])):
    os.makedirs(f'{R}/{lingua}', exist_ok=True)
    for a in os.listdir(f'{R}/{lingua}'): os.remove(f'{R}/{lingua}/{a}')
    for nomes, tam in ((CELULAR, (786, 1704)), (NOTEBOOK, (1920, 1200))):
        for n in nomes:
            for tema in ('claro', 'escuro'):
                i = Image.open(f'{sys.argv[1]}/{lingua}/{n}_{tema}.png').convert('RGB')
                s = f'{R}/{lingua}/{n}_{tema}.webp'
                if i.size != tam: i = i.resize(tam, Image.LANCZOS)
                i.save(s, quality=80, method=6); t += os.path.getsize(s)
print(t // 1024, 'KB')
