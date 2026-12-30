#!/usr/bin/env python3
"""Põe no site as telas da página da IA e da planilha que vira obra que o app acabou de desenhar, nos 29 idiomas.

    python3 ferramentas/telas/telas_da_ia.py <pasta site_ia> --dia 2026-12-30 --gestao <gestao_obras>
        [--permitir <pasta>] [--ligada q09] [--ligada he-IL=q10] [idioma ...]

<pasta site_ia>/<idioma>/ (test_visual/site_ia/LEIAME.md do gestao_obras): <tela>_<claro|escuro>.png e
alvo_<tela>_<x>_<y>_<largura>_<altura>.png (milésimos da tela), que diz onde o fio laranja chega. Sem lista de idiomas, todos os da pasta.
--permitir: <pasta>/<idioma>/ia_permitir_<claro|escuro>.png (a página de permitir não é do app). Sem ela, fica a que já está no site.
--ligada: o quadro de quadros/ em que o app avisa "Claude conectado" (sem ele, vale a tela assentada); pode mudar por idioma.
--dia: o dia em que as telas foram desenhadas. As datas da demonstração andam com ele: a planilha e a conversa são refeitas
(demonstracao.mjs) para dizerem o mesmo que a tela.

Para cada idioma grava public/telas/<idioma>/ia_*.webp e, em src/demonstracao/medidas.js, os alvos e o lugar das linhas e do nome da
obra na tela (medidos na imagem, da direita para a esquerda também). Falta uma tela, um alvo ou uma linha: aquele idioma não muda.
Olhe depois as folhas de conferência (--folhas <pasta>): cada tela com o que foi medido desenhado em cima.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parents[2]
TELAS_JS = (RAIZ / 'src/telas.js').read_text(encoding='utf-8')
MEDIDAS = RAIZ / 'src/demonstracao/medidas.js'
TAMANHO = (786, 1704)
TELAS = re.findall(r"'([^']+)'", re.search(r'export const TELAS_DA_IA = \[([^\]]*)\]', TELAS_JS).group(1))
COM_ALVO = ['ia_diario', 'ia_contas', 'ia_cronograma']
DIREITA = {'ar', 'he'}
TEMAS = ('claro', 'escuro')
CABECA = '''// Gerado por ferramentas/telas/telas_da_ia.py: não editar à mão. Onde cada coisa está nas telas ia_* de cada idioma, em % da largura e
// da altura da tela (medido na imagem; lado físico, também no árabe e no hebraico). Só os idiomas que já têm as próprias telas.
//   ia_*: o resultado que a conversa mostra (o contorno e o fio).
//   planilha: a altura de uma linha (passo) e o meio da primeira linha da planilha (base), em partes da altura da tela, para cada linha
//   ficar ao lado do que ela vira no app; nome: o nome da obra.
'''


def ler_medidas():
    if not MEDIDAS.exists():
        return {}
    texto = MEDIDAS.read_text(encoding='utf-8')
    return json.loads(texto[texto.index('MEDIDAS = ') + len('MEDIDAS = '):].rstrip().rstrip(';'))


def gravar_medidas(m):
    ordem = re.findall(r"codigo: '([^']+)'", (RAIZ / 'src/i18n/registro.js').read_text(encoding='utf-8'))
    linhas = [f'    "{c}": {json.dumps(m[c], ensure_ascii=False)}' for c in ordem if c in m]
    MEDIDAS.write_text(f'{CABECA}export const MEDIDAS = {{\n' + ',\n'.join(linhas) + '\n};\n', encoding='utf-8')


# ---------- as linhas da tela ----------

def faixas(marcas, junta=0, minimo=1):
    """Trechos seguidos de True: [(começo, fim)], juntando os que estão a até `junta` de distância."""
    saida = []
    for n in np.flatnonzero(marcas):
        if saida and n - saida[-1][1] <= junta + 1:
            saida[-1][1] = n
        else:
            saida.append([n, n])
    return [(a, b) for a, b in saida if b - a + 1 >= minimo]


def reta(pontos):
    """A base e o passo que melhor passam por [(linha, y)], e o maior desvio, em partes da altura."""
    n, y = np.array(pontos, float).T
    passo, base = np.polyfit(n, y, 1)
    return base, passo, float(np.abs(base + passo * n - y).max())


def preto(rgb):
    """Texto forte do app no claro: quase preto, sem ser o azul das barras."""
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    return (r < 80) & (g < 80) & (b < 90) & (b - r < 25)


def linhas_do_financeiro(rgb, direita):
    """As cinco linhas do Financeiro que têm par na planilha: entradas, saídas, a pagar, a receber e saldo previsto."""
    h, w = rgb.shape[:2]
    # O valor fica no fim da linha, antes da seta.
    lado = slice(int(w * .14), int(w * .42)) if direita else slice(int(w * .58), int(w * .86))
    escuro = preto(rgb[:, lado])
    escuro[: int(h * .37)] = False
    escuro[int(h * .815):] = False
    achadas = [(a + b) / 2 / h for a, b in faixas(escuro.sum(1) > 0, junta=5, minimo=int(h * .007)) if (escuro[a:b + 1].any(0)).mean() > .3 and b - a < h * .03]
    if len(achadas) != 5:
        raise ValueError(f'Financeiro: esperava 5 linhas de valor e achei {len(achadas)}: {[round(x, 3) for x in achadas]}')
    return reta(list(zip((7, 8, 12, 13, 14), achadas)))


def linhas_do_cronograma(rgb, _direita):
    """As barras das etapas, uma embaixo da outra: o nome fica um pouco acima da barra."""
    h, w = rgb.shape[:2]
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    azul = (abs(r - 25) < 28) & (abs(g - 80) < 28) & (abs(b - 135) < 32)
    cinza = (abs(r - 225) < 9) & (abs(g - 225) < 9) & (abs(b - 225) < 9)
    barra = azul | cinza
    barra[: int(h * .66)] = False
    barra[int(h * .9):] = False
    achadas = [(a, f) for a, f in faixas(barra.sum(1) > w * .14, junta=1, minimo=4) if f - a < h * .02]
    if len(achadas) < 4:
        raise ValueError(f'Cronograma: esperava 4 barras ou mais e achei {len(achadas)}')
    centros = [(a + f) / 2 / h for a, f in achadas[:4]]
    base, passo, desvio = reta(list(zip((11, 12, 13, 14), centros)))
    return base - .022, passo, desvio


def nome_na_capa(rgb):
    """O nome da obra na capa: as linhas brancas grandes acima do endereço."""
    h, w = rgb.shape[:2]
    branco = (rgb.min(2) > 244)
    branco[: int(h * .28)] = False
    branco[int(h * .452):] = False
    grupos = [(a, b) for a, b in faixas(branco.sum(1) > 2, junta=2, minimo=6) if branco[a:b + 1].sum() > 60]
    if len(grupos) < 2:
        raise ValueError('Cronograma: não achei o nome da obra na capa')
    *nome, endereco = grupos
    # O nome é bem maior que o endereço; o que estiver acima dele (a situação da obra) tem letra pequena.
    alto = max(b - a for a, b in nome)
    nome = [(a, b) for a, b in nome if b - a > alto * .55]
    topo, fim = nome[0][0], nome[-1][1]
    colunas = np.flatnonzero(branco[topo:fim + 1].any(0))
    return caixa(colunas[0] / w, topo / h, colunas[-1] / w, fim / h, .022, .009)


def caixa(x0, y0, x1, y1, dx, dy):
    x0, y0, x1, y1 = max(.005, x0 - dx), y0 - dy, min(.995, x1 + dx), y1 + dy
    return {k: round(float(v) * 100, 1) for k, v in {'x': x0, 'y': y0, 'l': x1 - x0, 'a': y1 - y0}.items()}


def medir(pasta, idioma):
    direita = idioma[:2] in DIREITA
    abrir = lambda tela: np.asarray(Image.open(pasta / f'{tela}_claro.png').convert('RGB').resize(TAMANHO, Image.LANCZOS))
    medidas = {}
    for tela in COM_ALVO:
        achados = [m for f in pasta.glob(f'alvo_{tela}_*.png') if (m := re.fullmatch(rf'alvo_{tela}_(-?\d+)_(-?\d+)_(\d+)_(\d+)', f.stem))]
        if len(achados) != 1:
            raise ValueError(f'alvo_{tela}_*.png: esperava 1 e achei {len(achados)}')
        x, y, l, a = (int(n) / 10 for n in achados[0].groups())
        # O contorno fica dentro da tela.
        x0, x1 = max(.5, x), min(99.5, x + l)
        medidas[tela] = {'x': round(x0, 1), 'y': y, 'l': round(x1 - x0, 1), 'a': a}
    planilha = {}
    for tela, linhas in (('ia_cronograma', linhas_do_cronograma), ('ia_contas', linhas_do_financeiro)):
        base, passo, desvio = linhas(abrir(tela), direita)
        if desvio > .009:
            raise ValueError(f'{tela}: as linhas não têm a mesma altura (desvio de {desvio:.3f}): um texto deve ter quebrado em duas linhas')
        planilha[tela] = {'base': round(base, 4), 'passo': round(passo, 4)}
    planilha['ia_cronograma']['nome'] = nome_na_capa(abrir('ia_cronograma'))
    # O cabeçalho encolhido do Financeiro tem lugar fixo.
    planilha['ia_contas']['nome'] = {'x': 4, 'y': 7.4, 'l': 92, 'a': 7.6}
    medidas['planilha'] = planilha
    return medidas


# ---------- a folha de conferência ----------

def folha(pasta, idioma, m, destino):
    imagens = [Image.open(pasta / f'{t}_claro.png').convert('RGB').resize(TAMANHO) for t in COM_ALVO]
    w, h = TAMANHO
    for tela, imagem in zip(COM_ALVO, imagens):
        d = ImageDraw.Draw(imagem)
        risco = lambda c, cor: d.rectangle([c['x'] * w / 100, c['y'] * h / 100, (c['x'] + c['l']) * w / 100, (c['y'] + c['a']) * h / 100], outline=cor, width=5)
        risco(m[tela], '#e8811f')
        p = m['planilha'].get(tela)
        if p:
            risco(p['nome'], '#d0021b')
            for n in range(17):
                y = (p['base'] + n * p['passo']) * h
                d.line([0, y, w, y], fill='#d0021b', width=2)
    juntas = Image.new('RGB', (w * 3, h))
    for n, i in enumerate(imagens):
        juntas.paste(i, (n * w, 0))
    destino.mkdir(parents=True, exist_ok=True)
    juntas.resize((w * 3 // 2, h // 2)).save(destino / f'{idioma}.png')


def main():
    p = argparse.ArgumentParser()
    p.add_argument('pasta', type=Path)
    p.add_argument('idiomas', nargs='*')
    p.add_argument('--dia', required=True)
    p.add_argument('--gestao', type=Path, required=True)
    p.add_argument('--permitir', type=Path)
    p.add_argument('--ligada', action='append', default=[])
    p.add_argument('--folhas', type=Path)
    a = p.parse_args()
    quadro_de = dict(q.split('=') if '=' in q else ('', q) for q in a.ligada)

    medidas, prontos, recusados = ler_medidas(), [], []
    for idioma in a.idiomas or sorted(d.name for d in a.pasta.iterdir() if re.fullmatch(r'[a-z]{2}-[A-Z]{2}', d.name)):
        pasta, destino = a.pasta / idioma, RAIZ / 'public/telas' / idioma
        origens, faltam = {}, []
        for tela in TELAS:
            for tema in TEMAS:
                arquivo = pasta / f'{tela}_{tema}.png'
                quadro = quadro_de.get(idioma, quadro_de.get(''))
                if tela == 'ia_ligada' and quadro:
                    arquivo = pasta / 'quadros' / f'ia_ligada_{quadro}_{tema}.png'
                if tela == 'ia_permitir':
                    if not a.permitir:
                        if not (destino / f'{tela}_{tema}.webp').is_file():
                            faltam.append(f'{tela}_{tema} (use --permitir)')
                        continue
                    arquivo = a.permitir / idioma / f'{tela}_{tema}.png'
                origens[tela, tema] = arquivo
                if not arquivo.is_file():
                    faltam.append(str(arquivo))
        try:
            if faltam:
                raise ValueError('faltam ' + ', '.join(faltam))
            nova = medir(pasta, idioma)
        except ValueError as erro:
            recusados.append(f'{idioma}: {erro}')
            continue
        for (tela, tema), arquivo in origens.items():
            imagem = Image.open(arquivo).convert('RGB')
            if imagem.size != TAMANHO:
                imagem = imagem.resize(TAMANHO, Image.LANCZOS)
            imagem.save(destino / f'{tela}_{tema}.webp', quality=86, method=6)
        medidas[idioma] = nova
        prontos.append(idioma)
        if a.folhas:
            folha(pasta, idioma, nova, a.folhas)
        print(idioma, json.dumps(nova), flush=True)
    if prontos:
        gravar_medidas(medidas)
        subprocess.run(['node', str(RAIZ / 'ferramentas/telas/demonstracao.mjs'), '--gestao', str(a.gestao), '--dia', a.dia, *prontos], check=True)
    print(f'{len(prontos)} idioma(s) no site.')
    if recusados:
        sys.exit('Não mudaram:\n  ' + '\n  '.join(recusados))


if __name__ == '__main__':
    main()
