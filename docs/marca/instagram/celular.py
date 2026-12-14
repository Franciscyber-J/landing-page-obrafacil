"""Celular inclinado com print real (padrão das artes do ObraFácil).

Uso: python3 celular.py entrada.png saida.png [angulo]
O print (1080 de largura, sem barras do sistema) entra abaixo de uma faixa de status desenhada (12:00 e furo da
câmera), dentro de um aparelho genérico com moldura preta, botões laterais e barra de gestos; depois o aparelho é
inclinado com leve perspectiva e sombra, em PNG transparente.
"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ent, sai = sys.argv[1], sys.argv[2]
ang = float(sys.argv[3]) if len(sys.argv) > 3 else 8.0

SW, SH = 1080, 2340            # tela
BZ = 34                        # moldura
R_TELA, R_CORPO = 110, 140
STATUS = 120

tela = Image.new('RGB', (SW, SH), (245, 246, 248))
p = Image.open(ent).convert('RGB')
p = p.resize((SW, int(p.size[1] * SW / p.size[0])), Image.LANCZOS)
tela.paste(p.crop((0, 0, SW, min(p.size[1], SH - STATUS))), (0, STATUS))
# faixa de status com a cor do topo do print
cor = p.getpixel((SW // 2, 4))
d = ImageDraw.Draw(tela)
d.rectangle((0, 0, SW, STATUS), fill=cor)
lum = 0.299 * cor[0] + 0.587 * cor[1] + 0.114 * cor[2]
txt = (20, 20, 24) if lum > 128 else (250, 250, 250)
f = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 46)
d.text((70, 36), '12:00', font=f, fill=txt)
d.ellipse((SW // 2 - 24, 36, SW // 2 + 24, 84), fill=(10, 10, 12))
# barra de gestos
d.rounded_rectangle((SW // 2 - 150, SH - 34, SW // 2 + 150, SH - 22), radius=6, fill=(30, 30, 34))

masc = Image.new('L', (SW, SH), 0)
ImageDraw.Draw(masc).rounded_rectangle((0, 0, SW - 1, SH - 1), radius=R_TELA, fill=255)

CW, CH = SW + 2 * BZ, SH + 2 * BZ
M = 40  # margem para os botões
corpo = Image.new('RGBA', (CW + 2 * M, CH + 2 * M), (0, 0, 0, 0))
dc = ImageDraw.Draw(corpo)
# botões laterais (direita)
dc.rounded_rectangle((M + CW - 6, M + 420, M + CW + 14, M + 600), radius=8, fill=(28, 28, 32))
dc.rounded_rectangle((M + CW - 6, M + 680, M + CW + 14, M + 1000), radius=8, fill=(28, 28, 32))
dc.rounded_rectangle((M, M, M + CW - 1, M + CH - 1), radius=R_CORPO, fill=(18, 18, 22))
dc.rounded_rectangle((M + 6, M + 6, M + CW - 7, M + CH - 7), radius=R_CORPO - 6, outline=(70, 72, 80), width=3)
corpo.paste(tela, (M + BZ, M + BZ), masc)

# perspectiva leve: lado esquerdo um pouco menor (o aparelho gira para a direita)
w, h = corpo.size
enc = 0.035
coeffs_src = [(0, 0), (w, 0), (w, h), (0, h)]
coeffs_dst = [(0, h * enc), (w, 0), (w, h), (0, h * (1 - enc))]


def coefs(pa, pb):
    import numpy as np
    m = []
    for (x, y), (X, Y) in zip(pa, pb):
        m.append([X, Y, 1, 0, 0, 0, -x * X, -x * Y])
        m.append([0, 0, 0, X, Y, 1, -y * X, -y * Y])
    A = np.array(m, dtype=float)
    B = np.array([c for xy in pa for c in xy], dtype=float)
    return list(np.linalg.solve(A, B))


corpo = corpo.transform((w, h), Image.PERSPECTIVE, coefs(coeffs_src, coeffs_dst), Image.BICUBIC)
corpo = corpo.rotate(ang, resample=Image.BICUBIC, expand=True)

# sombra
alfa = corpo.split()[3]
sombra = Image.new('RGBA', corpo.size, (0, 0, 0, 0))
sombra.putalpha(alfa.point(lambda a: int(a * 0.55)))
pad = 90
final = Image.new('RGBA', (corpo.size[0] + 2 * pad, corpo.size[1] + 2 * pad), (0, 0, 0, 0))
s = Image.new('RGBA', final.size, (0, 0, 0, 0))
s.paste(sombra, (pad + 30, pad + 45))
s = s.filter(ImageFilter.GaussianBlur(38))
final.alpha_composite(s)
final.alpha_composite(corpo, (pad, pad))
final = final.crop(final.getbbox())
final = final.resize((int(final.size[0] * 0.62), int(final.size[1] * 0.62)), Image.LANCZOS)
final.save(sai, optimize=True)
print(sai, final.size)
