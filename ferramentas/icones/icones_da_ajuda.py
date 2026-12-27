#!/usr/bin/env python3
"""Traz para o site os desenhos dos ícones da Central de Ajuda, os mesmos do app.

    python3 ferramentas/icones/icones_da_ajuda.py <pasta do gestao_obras>

Lê ajuda/listas/icones.json (os nomes que um artigo pode usar) e ferramentas/icones/desenhos.py (o traço de cada um) e grava
src/ajuda/icones.js. Rode quando o app ganhar um ícone novo na lista. Se faltar um desenho, ou se o traço usar algo que o site não
conhece, não grava nada.
"""
import json
import re
import sys
from pathlib import Path

DESTINO = Path(__file__).resolve().parents[2] / 'src/ajuda/icones.js'
# Os dos assuntos (iconeDoModulo, em lib/ajuda/widgets/componentes_ajuda.dart) e o de ampliar.
SEMPRE = ['foguete', 'predio', 'graficoLinha', 'prancheta', 'foto', 'aviso', 'checklist', 'pessoas', 'dinheiro', 'carteira',
          'caixa', 'calculadora', 'olho', 'rota', 'livro', 'expandir']
ATRIBUTOS = {'path': {'d'}, 'circle': {'cx', 'cy', 'r'}, 'rect': {'x', 'y', 'width', 'height', 'rx'}}
CHEIO = {'fill': 'currentColor', 'stroke': 'none'}


def partes(nome, svg):
    achadas = re.findall(r'<(\w+)([^>]*?)/>', svg)
    if not achadas or ''.join(f'<{t}{a}/>' for t, a in achadas) != svg:
        raise SystemExit(f'{nome}: desenho fora do formato esperado')
    saida = []
    for tag, bruto in achadas:
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', bruto))
        cheio = all(a.pop(k, None) == v for k, v in CHEIO.items())
        if tag not in ATRIBUTOS or set(a) - ATRIBUTOS[tag]:
            raise SystemExit(f'{nome}: <{tag}> com {sorted(a)}')
        saida.append([tag, a, 1] if cheio else [tag, a])
    return saida


def principal():
    app = Path(sys.argv[1]).resolve()
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(app / 'ferramentas/icones'))
    from desenhos import GLIFOS
    glifos = {nome: (svg, espelha) for nome, svg, espelha in GLIFOS}
    nomes = sorted(set(json.loads((app / 'ajuda/listas/icones.json').read_text('utf-8'))['icones']) | set(SEMPRE))
    faltam = [n for n in nomes if n not in glifos]
    if faltam:
        raise SystemExit(f'sem desenho: {", ".join(faltam)}')
    linhas = [
        '// Gerado por ferramentas/icones/icones_da_ajuda.py a partir dos desenhos do app (gestao_obras,',
        '// ferramentas/icones/desenhos.py). Não edite à mão. Cada parte: [elemento, atributos, 1 se for preenchida].',
        'export const ICONES = {',
        *[f'    {n}: {json.dumps(partes(n, glifos[n][0]), separators=(",", ":"))},' for n in nomes],
        '};',
        '',
        '// Os que apontam para um lado: viram em árabe e hebraico, como no app.',
        f'export const ESPELHADOS = {json.dumps([n for n in nomes if glifos[n][1]])};',
        '',
    ]
    DESTINO.write_text('\n'.join(linhas), 'utf-8')
    print(f'{len(nomes)} ícones em {DESTINO}')


if __name__ == '__main__':
    principal()
