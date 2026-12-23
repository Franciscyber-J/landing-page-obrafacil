"""Fontes dentro do CSS, só com as letras usadas nas páginas geradas (num quadro isolado, arquivo de fonte separado é
bloqueado). Rodar depois do gerar.mjs, sempre que um texto mudar:
  python3 gerador/fontes.py <pasta @fontsource-variable>"""
import base64, glob, html, io, os, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont
F = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def letras(padrao):
    t = ''.join(open(p, encoding='utf8').read() for p in glob.glob(os.path.join(R, padrao)))
    return {ord(c) for c in html.unescape(t) if ord(c) > 31}
def corta(p, cs):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.notdef_outline = True
    f = TTFont(p); s = subset.Subsetter(o); s.populate(unicodes=cs); s.subset(f); f.flavor = 'woff2'; b = io.BytesIO(); f.save(b); return b.getvalue()
def faces(pacote, familia, quero):
    """As partes do pacote (cada uma com a sua faixa) que têm alguma letra pedida."""
    css = ''; resta = set(quero)
    for bl in open(f'{F}/{pacote}/index.css', encoding='utf8').read().split('@font-face')[1:]:
        arq = re.search(r'files/([\w.-]+)', bl).group(1); cs = set()
        for x in re.search(r'unicode-range:\s*([^;]+)', bl).group(1).split(','):
            a = x.strip()[2:].split('-'); cs |= set(range(int(a[0], 16), int(a[-1], 16) + 1))
        q = sorted(cs & resta)
        if not q: continue
        tem = TTFont(f'{F}/{pacote}/files/{arq}').getBestCmap(); q = [c for c in q if c in tem]
        if not q: continue
        b = base64.b64encode(corta(f'{F}/{pacote}/files/{arq}', q)).decode(); resta -= set(q)
        css += f"@font-face{{font-family:{familia};src:url(data:font/woff2;base64,{b}) format('woff2');font-weight:100 900;font-display:swap;unicode-range:{','.join('U+%X' % c for c in q)}}}\n"
    return css, resta
def grava(nome, css): open(os.path.join(R, 'fontes', nome), 'w').write(css); print(nome, len(css) // 1024, 'KB')
tudo = letras('*.html'); geo, resta = faces('geologica', 'Geo', {c for c in tudo if c < 0x530 or 0x1e00 <= c < 0x2200} | set(range(0x20, 0x17f)))
menu = {ord(c) for c in ''.join(re.findall(r'<ul class="linguas">.*?</ul>', open(os.path.join(R, 'index.html'), encoding='utf8').read(), re.S))}; resta = {c for c in menu if c >= 0x590 or c in resta}
nomes = ''
for p in ('arabic', 'hebrew', 'devanagari', 'thai', 'jp', 'kr', 'tc'):
    css, resta = faces(f'noto-sans-{p}', 'Nomes', {c for c in resta if c > 0x58f and not 0x1e00 <= c < 0x2200}); nomes += css
print('sem fonte no menu:', ''.join(map(chr, sorted(resta))))
grava('letras.css', geo + nomes)
grava('arabe.css', faces('noto-sans-arabic', 'Arabe', {c for c in letras('*ar.html') if c > 0x5ff})[0])
css, falta = faces('noto-sans-jp', 'Jap', {c for c in letras('*ja.html') if c > 0x2fff or c in (0x2026, 0x201c, 0x201d)}); grava('japones.css', css); print('faltam no japonês:', ''.join(map(chr, sorted(falta)))[:60])
