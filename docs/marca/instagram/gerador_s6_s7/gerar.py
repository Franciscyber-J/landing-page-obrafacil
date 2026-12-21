"""Artes das semanas 6 e 7 do Instagram do ObraFácil (HTML -> JPG pelo Playwright).
Uso: python3 -I gerar.py [filtro]
"""
import sys, os, json, html
from pathlib import Path
from playwright.sync_api import sync_playwright

B = Path(__file__).resolve().parent
OUT = B / 'saida'; OUT.mkdir(exist_ok=True)
U = lambda p: (B / p).as_uri()

GP = (B / 'selos/googleplay_preto.svg').as_uri()
AS = (B / 'selos/appstore_preto.svg').as_uri()
LOGO = U('img/logo_escuro.png')

CSS = """
@font-face{font-family:P;src:url(file:///usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf);font-weight:700}
@font-face{font-family:P;src:url(file:///usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf);font-weight:800}
@font-face{font-family:P;src:url(file:///usr/share/fonts/truetype/google-fonts/Poppins-Medium.ttf);font-weight:600}
@font-face{font-family:I;src:url(file:///usr/share/fonts/opentype/inter/Inter-Medium.otf);font-weight:500}
@font-face{font-family:I;src:url(file:///usr/share/fonts/opentype/inter/Inter-SemiBold.otf);font-weight:600}
@font-face{font-family:I;src:url(file:///usr/share/fonts/opentype/inter/Inter-Bold.otf);font-weight:700}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:WPX;height:HPX;overflow:hidden}
body{position:relative;background:#0E2238;color:#fff;font-family:I,sans-serif}
.fundo{position:absolute;inset:0;background:
 radial-gradient(1200px 900px at 85% 30%, #1B4272 0%, rgba(27,66,114,0) 60%),
 radial-gradient(900px 700px at 0% 100%, #13304F 0%, rgba(19,48,79,0) 70%), #0E2238}
.grade{position:absolute;inset:0;opacity:.07;background-image:linear-gradient(#9fc3ff 1px,transparent 1px),linear-gradient(90deg,#9fc3ff 1px,transparent 1px);background-size:72px 72px;
 -webkit-mask-image:radial-gradient(closest-side at 70% 40%, #000 30%, transparent 100%)}
.arco{position:absolute;border:3px solid rgba(232,129,31,.55);border-radius:50%}
.t{font-family:P;font-weight:800;line-height:1.04;letter-spacing:-1.5px}
.t em{font-style:normal;color:#E8811F}
.s{font-family:I;font-weight:500;color:#C9D7E8;line-height:1.38}
.s b{color:#fff;font-weight:700}
.eti{display:inline-flex;align-items:center;gap:12px;font-family:I;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#E8811F;font-size:26px}
.eti:before{content:"";width:44px;height:4px;background:#E8811F;border-radius:2px}
.logo{position:absolute;height:64px}
.cel{position:absolute;filter:drop-shadow(0 30px 50px rgba(0,0,0,.35))}
.balao{position:absolute;background:#fff;color:#0E2238;border-radius:22px;padding:22px 26px;font-family:I;font-weight:700;font-size:28px;line-height:1.22;
 box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;gap:16px;align-items:center;max-width:380px}
.balao i{flex:0 0 auto;width:50px;height:50px;border-radius:14px;background:#FFF1E3;display:grid;place-items:center;color:#E8811F;font-style:normal;font-size:28px}
.lojas{position:absolute;display:flex;gap:18px;align-items:center}
.lojas img{height:var(--h);display:block}
.win{height:var(--h);white-space:nowrap;background:#000;border:1.5px solid #A6A6A6;border-radius:calc(var(--h)*.18);display:flex;align-items:center;gap:calc(var(--h)*.16);padding:0 calc(var(--h)*.22);color:#fff}
.win svg{height:calc(var(--h)*.52)}
.win span{display:flex;flex-direction:column;line-height:1}
.win small{font-size:calc(var(--h)*.2);font-weight:500;letter-spacing:.3px}
.win strong{font-size:calc(var(--h)*.33);font-weight:600;font-family:I;margin-top:calc(var(--h)*.04)}
.legal{position:absolute;font-size:17px;color:#7F95B0;font-family:I;font-weight:500}
.pill{display:inline-block;background:#E8811F;color:#fff;font-family:I;font-weight:700;border-radius:999px;padding:12px 26px;font-size:28px}
.num{font-family:P;font-weight:800;color:#E8811F}
.seta{position:absolute;font-family:I;font-weight:600;color:#C9D7E8;font-size:26px;letter-spacing:1px}
"""

MONITOR = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.5" width="19" height="13" rx="2"/><path d="M8 20.5h8M12 16.5v4"/></svg>'


def lojas(x, y, h=88, w=None, legal=True, centro=False):
    pos = f'left:{x}px;top:{y}px' if not centro else f'left:0;right:0;top:{y}px;justify-content:center'
    s = (f'<div class="lojas" style="{pos};--h:{h}px"><img src="{GP}" alt=""><img src="{AS}" alt="">'
         f'<div class="win">{MONITOR}<span><small>Também no</small><strong>Windows e Web</strong></span></div></div>')
    if legal:
        lp = f'left:{x}px;top:{y + h + 16}px' if not centro else f'left:0;right:0;text-align:center;top:{y + h + 16}px'
        s += (f'<div class="legal" style="{lp}">Google Play e o logotipo do Google Play são marcas da Google LLC. '
              f'Apple e App Store são marcas da Apple Inc.</div>')
    return s


def doc(w, h, corpo, fundo=True):
    css = CSS.replace('WPX', f'{w}px').replace('HPX', f'{h}px')
    f = '<div class="fundo"></div><div class="grade"></div>' if fundo else ''
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{f}{corpo}</body></html>'


def cel(nome):
    p = B / 'cel' / f'cel_{nome}.png'
    if not p.exists():
        p = B / 'img' / f'{nome}.png'
    return p.as_uri()


# ---------------- story (1080 x 1920) -----------------
def st_texto(eti, titulo, sub='', logo=True, tam=104, top=520):
    c = f'<div class="arco" style="width:900px;height:900px;right:-420px;top:-300px"></div>'
    c += f'<div style="position:absolute;left:90px;right:90px;top:{top}px">'
    if eti:
        c += f'<div class="eti">{eti}</div><div style="height:40px"></div>'
    c += f'<div class="t" style="font-size:{tam}px">{titulo}</div>'
    if sub:
        c += f'<div class="s" style="font-size:44px;margin-top:48px">{sub}</div>'
    c += '</div>'
    if logo:
        c += f'<img class="logo" src="{LOGO}" style="left:90px;bottom:150px;height:70px">'
    return doc(1080, 1920, c)


def st_cel(eti, titulo, celular, baloes=(), sub=''):
    c = f'<div style="position:absolute;left:90px;right:90px;top:200px">'
    c += f'<div class="eti">{eti}</div><div style="height:30px"></div><div class="t" style="font-size:82px">{titulo}</div>'
    if sub:
        c += f'<div class="s" style="font-size:38px;margin-top:28px">{sub}</div>'
    c += '</div>'
    c += f'<img class="cel" src="{cel(celular)}" style="left:200px;top:640px;width:780px">'
    for (txt, ic, x, y) in baloes:
        c += f'<div class="balao" style="left:{x}px;top:{y}px"><i>{ic}</i>{txt}</div>'
    c += f'<img class="logo" src="{LOGO}" style="left:90px;bottom:70px;height:56px">'
    return doc(1080, 1920, c)


def st_cta(titulo, sub, eti='Comece grátis'):
    # faixa 1100-1340 livre para a figurinha de link
    c = '<div class="arco" style="width:1000px;height:1000px;left:-520px;bottom:-460px"></div>'
    c += f'<div style="position:absolute;left:90px;right:90px;top:330px"><div class="eti">{eti}</div><div style="height:40px"></div>'
    c += f'<div class="t" style="font-size:100px">{titulo}</div><div class="s" style="font-size:44px;margin-top:44px">{sub}</div></div>'
    c += '<div class="seta" style="left:0;right:0;text-align:center;top:1040px">toque no link ↓</div>'
    c += lojas(0, 1430, h=86, centro=True)
    c += f'<img class="logo" src="{LOGO}" style="left:50%;transform:translateX(-50%);bottom:120px;height:66px">'
    return doc(1080, 1920, c)


def st_post_novo(titulo, sub):
    c = '<div class="arco" style="width:820px;height:820px;right:-380px;top:180px"></div>'
    c += f'<div style="position:absolute;left:90px;right:90px;top:640px"><div class="pill">Post novo no feed</div><div style="height:50px"></div>'
    c += f'<div class="t" style="font-size:96px">{titulo}</div><div class="s" style="font-size:44px;margin-top:44px">{sub}</div></div>'
    c += f'<img class="logo" src="{LOGO}" style="left:90px;bottom:150px;height:70px">'
    return doc(1080, 1920, c)


def st_lista(eti, titulo, itens, rodape_lojas=False):
    c = f'<div style="position:absolute;left:90px;right:90px;top:260px"><div class="eti">{eti}</div><div style="height:34px"></div>'
    c += f'<div class="t" style="font-size:92px">{titulo}</div><div style="height:60px"></div>'
    for it in itens:
        c += (f'<div style="display:flex;gap:26px;align-items:flex-start;margin-bottom:38px"><div style="flex:0 0 auto;width:20px;height:20px;border-radius:50%;'
              f'background:#E8811F;margin-top:16px"></div><div class="s" style="font-size:42px;color:#fff">{it}</div></div>')
    c += '</div>'
    if rodape_lojas:
        c += lojas(0, 1600, h=80, centro=True)
    else:
        c += f'<img class="logo" src="{LOGO}" style="left:90px;bottom:150px;height:70px">'
    return doc(1080, 1920, c)


# ---------------- festas -----------------
def luzes(pts, cor='#FFC46B'):
    s = ''
    for i, (x, y) in enumerate(pts):
        r = 9 if i % 3 else 11
        s += f'<circle cx="{x}" cy="{y}" r="{r * 3}" fill="{cor}" opacity=".18"/><circle cx="{x}" cy="{y}" r="{r}" fill="{cor}"/>'
    return s


def cena_natal(w, h):
    # guindaste em silhueta com fio de luzes e estrela laranja no topo da torre
    tx = int(w * .70)   # torre
    topo = int(h * .30)
    base = h
    jib_l, jib_r = int(w * .12), int(w * .97)
    jy = topo + 40
    torre = ''
    passo = 60
    for y in range(jy, base, passo):
        torre += f'<path d="M{tx-26},{y} L{tx+26},{y+passo} M{tx+26},{y} L{tx-26},{y+passo}" stroke="#1E4470" stroke-width="5"/>'
    lanca = ''
    for x in range(jib_l, jib_r, 70):
        lanca += f'<path d="M{x},{jy} L{x+35},{jy+46} L{x+70},{jy}" stroke="#1E4470" stroke-width="5" fill="none"/>'
    # fio de luzes em curvas (catenárias) pendurado na lança
    pts = []
    import math
    seg = [(jib_l + 20, tx - 40), (tx + 40, jib_r - 10)]
    for a, b in seg:
        n = max(6, (b - a) // 46)
        for i in range(n + 1):
            t = i / n
            x = a + (b - a) * t
            y = jy + 80 + 70 * math.sin(math.pi * t)
            pts.append((round(x), round(y)))
    fio = 'M' + ' L'.join(f'{x},{y}' for x, y in pts[:len(pts)//2]) + ' M' + ' L'.join(f'{x},{y}' for x, y in pts[len(pts)//2:])
    # cabo e gancho com pequeno pacote de presente
    gx = int(w * .30)
    gy = int(h * .52) if h > 1500 else int(h * .465)
    gancho = (f'<path d="M{gx},{jy+46} L{gx},{gy}" stroke="#2A578A" stroke-width="3"/>'
              f'<rect x="{gx-45}" y="{gy}" width="90" height="80" rx="8" fill="#E8811F"/>'
              f'<rect x="{gx-8}" y="{gy}" width="16" height="80" fill="#FFD9B0"/>'
              f'<rect x="{gx-45}" y="{gy+30}" width="90" height="14" fill="#FFD9B0"/>')
    estrela = ''
    cx, cy, R = tx, topo - 70, 46
    p = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rr = R if i % 2 == 0 else R * .45
        p.append(f'{cx + rr*math.cos(ang):.1f},{cy + rr*math.sin(ang):.1f}')
    estrela = (f'<circle cx="{cx}" cy="{cy}" r="150" fill="url(#halo)"/>'
               f'<polygon points="{" ".join(p)}" fill="#E8811F"/>')
    neve = ''
    import random
    rnd = random.Random(7)
    for _ in range(70):
        x, y, r = rnd.randint(0, w), rnd.randint(0, h), rnd.choice([2, 2, 3, 4])
        neve += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity="{rnd.choice([.25,.4,.6])}"/>'
    return (f'<svg style="position:absolute;inset:0" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
            f'<defs><radialGradient id="halo"><stop offset="0" stop-color="#E8811F" stop-opacity=".55"/><stop offset="1" stop-color="#E8811F" stop-opacity="0"/></radialGradient></defs>'
            f'{neve}<path d="M{tx},{topo-20} L{tx},{jy}" stroke="#1E4470" stroke-width="8"/>'
            f'<path d="M{tx},{topo-20} L{jib_l},{jy} M{tx},{topo-20} L{jib_r},{jy}" stroke="#1E4470" stroke-width="4"/>'
            f'<rect x="{jib_l}" y="{jy-4}" width="{jib_r-jib_l}" height="8" fill="#1E4470"/>{lanca}'
            f'<rect x="{tx-30}" y="{jy}" width="60" height="{base-jy}" fill="none" stroke="#1E4470" stroke-width="6"/>{torre}'
            f'{gancho}<path d="{fio}" stroke="#3D5C80" stroke-width="2.5" fill="none"/>{luzes(pts)}{estrela}</svg>')


def cena_ano_novo(w, h, ano_y):
    import math, random
    rnd = random.Random(3)
    s = f'<svg style="position:absolute;inset:0" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
    # fogos
    for (cx, cy, R, cor) in [(w*.20, h*.13, 120, '#E8811F'), (w*.74, h*.12, 170, '#FFC46B'), (w*.48, h*.06, 70, '#FFFFFF'), (w*.93, h*.27, 80, '#E8811F')]:
        n = 22
        for i in range(n):
            a = 2 * math.pi * i / n
            r1, r2 = R * .35, R * (0.85 + rnd.random() * .25)
            s += (f'<line x1="{cx + r1*math.cos(a):.0f}" y1="{cy + r1*math.sin(a):.0f}" x2="{cx + r2*math.cos(a):.0f}" '
                  f'y2="{cy + r2*math.sin(a):.0f}" stroke="{cor}" stroke-width="5" stroke-linecap="round" opacity=".9"/>'
                  f'<circle cx="{cx + (r2+14)*math.cos(a):.0f}" cy="{cy + (r2+14)*math.sin(a):.0f}" r="4" fill="{cor}"/>')
    # prédios com janelas acesas
    x = -20
    while x < w:
        bw = rnd.randint(110, 190)
        bh = rnd.randint(int(h * .14), int(h * .30))
        y0 = h - bh
        s += f'<rect x="{x}" y="{y0}" width="{bw}" height="{bh}" fill="#132E4D"/>'
        for jy in range(y0 + 26, h - 20, 46):
            for jx in range(x + 20, x + bw - 24, 38):
                if rnd.random() < .42:
                    s += f'<rect x="{jx}" y="{jy}" width="18" height="24" rx="2" fill="#FFC46B" opacity="{rnd.choice([.55,.8,1])}"/>'
        x += bw + rnd.randint(8, 22)
    # guindaste pequeno no alto de um prédio
    s += '</svg>'
    return s


def natal(w, h, titulo, sub, assinatura=True):
    c = cena_natal(w, h)
    c += '<div style="position:absolute;left:0;right:0;bottom:0;height:52%;background:linear-gradient(rgba(14,34,56,0),rgba(14,34,56,.92) 35%)"></div>'
    top = int(h * .60) if h > 1500 else int(h * .56)
    c += f'<div style="position:absolute;left:90px;right:90px;top:{top}px">'
    c += f'<div class="t" style="font-size:{150 if h>1500 else 128}px">{titulo}</div>'
    c += f'<div class="s" style="font-size:{44 if h>1500 else 38}px;margin-top:34px;max-width:860px">{sub}</div></div>'
    if assinatura:
        c += f'<img class="logo" src="{LOGO}" style="left:90px;bottom:{110 if h>1500 else 70}px;height:{66 if h>1500 else 58}px">'
    return doc(w, h, c)


def ano_novo(w, h, titulo, sub):
    c = cena_ano_novo(w, h, 0)
    top = int(h * .36) if h > 1500 else int(h * .33)
    c += f'<div style="position:absolute;left:90px;right:90px;top:{top}px">'
    c += f'<div class="t" style="font-size:{170 if h>1500 else 150}px">{titulo}</div>'
    c += f'<div class="s" style="font-size:{44 if h>1500 else 38}px;margin-top:30px;max-width:880px;color:#E3ECF6">{sub}</div></div>'
    c += f'<div style="position:absolute;left:0;right:0;bottom:0;height:{int(h*.12)}px;background:linear-gradient(transparent,#0E2238)"></div>'
    c += f'<img class="logo" src="{LOGO}" style="left:90px;top:{int(h*.36)+ (560 if h>1500 else 470)}px;height:{66 if h>1500 else 56}px">'
    return doc(w, h, c)


# ---------------- feed (1080 x 1350) -----------------
def fd_capa(eti, titulo, sub, celular=None, arraste=True):
    c = '<div class="arco" style="width:900px;height:900px;right:-430px;bottom:-420px"></div>'
    c += f'<div style="position:absolute;left:80px;top:110px;width:{560 if celular else 900}px"><div class="eti">{eti}</div><div style="height:30px"></div>'
    c += f'<div class="t" style="font-size:{84 if celular else 100}px">{titulo}</div><div class="s" style="font-size:36px;margin-top:34px">{sub}</div></div>'
    if celular:
        c += f'<img class="cel" src="{cel(celular)}" style="left:600px;top:300px;width:450px">'
    c += f'<img class="logo" src="{LOGO}" style="left:80px;bottom:70px;height:54px">'
    if arraste:
        c += '<div class="seta" style="right:80px;bottom:84px">arraste →</div>'
    return doc(1080, 1350, c)


def fd_passo(n, titulo, sub, celular, baloes=(), pro=False):
    c = f'<div style="position:absolute;left:80px;top:100px;width:480px">'
    c += f'<div class="num" style="font-size:150px;line-height:1">{n}</div>'
    c += f'<div class="t" style="font-size:62px;margin-top:20px">{titulo}</div>'
    c += f'<div class="s" style="font-size:33px;margin-top:28px">{sub}</div>'
    if pro:
        c += '<div style="margin-top:30px"><span class="pill" style="font-size:24px;padding:10px 22px">Plano PRO</span></div>'
    c += '</div>'
    c += f'<img class="cel" src="{cel(celular)}" style="left:565px;top:330px;width:495px">'
    for (txt, ic, x, y) in baloes:
        c += f'<div class="balao" style="left:{x}px;top:{y}px;font-size:25px;max-width:330px"><i>{ic}</i>{txt}</div>'
    c += f'<img class="logo" src="{LOGO}" style="left:80px;bottom:64px;height:48px">'
    return doc(1080, 1350, c)


def fd_cta(titulo, sub):
    c = '<div class="arco" style="width:1100px;height:1100px;left:-560px;top:-520px"></div>'
    c += f'<img src="{U("img/simbolo.png")}" style="position:absolute;left:80px;top:120px;width:120px">'
    c += f'<div style="position:absolute;left:80px;right:80px;top:300px"><div class="t" style="font-size:96px">{titulo}</div>'
    c += f'<div class="s" style="font-size:38px;margin-top:36px">{sub}</div></div>'
    c += lojas(80, 1000, h=92)
    return doc(1080, 1350, c)


def fd_produto(eti, titulo, sub, celular, baloes=(), lojas_rodape=True):
    c = '<div class="arco" style="width:900px;height:900px;right:-430px;top:-300px"></div>'
    c += f'<div style="position:absolute;left:80px;top:100px;width:500px"><div class="eti">{eti}</div><div style="height:26px"></div>'
    c += f'<div class="t" style="font-size:76px">{titulo}</div><div class="s" style="font-size:34px;margin-top:30px">{sub}</div></div>'
    c += f'<img class="cel" src="{cel(celular)}" style="left:590px;top:120px;width:450px">'
    for (txt, ic, x, y) in baloes:
        c += f'<div class="balao" style="left:{x}px;top:{y}px;font-size:25px;max-width:330px"><i>{ic}</i>{txt}</div>'
    if lojas_rodape:
        c += '<div style="position:absolute;left:0;right:0;bottom:0;height:250px;background:linear-gradient(transparent,#0B1C2F 45%)"></div>'
        c += lojas(80, 1130, h=74)
    return doc(1080, 1350, c)


sys.path.insert(0, str(B)); from conteudo import PECAS  # noqa: E402

if __name__ == '__main__':
    filtro = sys.argv[1] if len(sys.argv) > 1 else ''
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        for nome, (w, h, fn, args) in PECAS.items():
            if filtro and filtro not in nome:
                continue
            html_ = globals()[fn](*args)
            (OUT / f'{nome}.html').write_text(html_, encoding='utf-8')
            pg = br.new_page(viewport={'width': w, 'height': h})
            pg.goto((OUT / f'{nome}.html').as_uri())
            pg.wait_for_timeout(150)
            pg.screenshot(path=str(OUT / f'{nome}.jpg'), type='jpeg', quality=92)
            pg.close()
            print(nome)
        br.close()
