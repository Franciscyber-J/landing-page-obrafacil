# Fontes dentro do CSS (num quadro isolado, arquivo de fonte separado é bloqueado). Árabe e japonês vão só com as letras usadas.
# Uso: python3 gerador/fontes.py <pasta @fontsource-variable>
import sys,re,os,json,base64,io,glob
from fontTools import subset
from fontTools.ttLib import TTFont
F=sys.argv[1];A=os.path.dirname(os.path.abspath(__file__));O=os.path.join(A,'../comum/fontes/');R=os.path.join(A,'../../../../src/i18n/textos/')
b64=lambda b:'url(data:font/woff2;base64,'+base64.b64encode(b).decode()+") format('woff2')"
def recorta(p,cs):
    o=subset.Options();o.flavor='woff2';o.layout_features=['*'];o.notdef_outline=True
    f=TTFont(p);s=subset.Subsetter(o);s.populate(unicodes=cs);s.subset(f);f.flavor='woff2';b=io.BytesIO();f.save(b);return b.getvalue(),len(f.getBestCmap() or {})
LAT=set(range(0x20,0x17f))|set(range(0x2010,0x2040))|{0x20ac,0x2122,0x2032,0x2033,0xd7,0x2212}
def latina(nome,arq,saida,extra=''):
    css=''
    for parte in ('latin',):  # a prévia só usa português, inglês e o alfabeto latino dentro do árabe e do japonês
        for p in glob.glob(f'{F}/{arq.replace("PARTE",parte)}'):
            r=re.search(r"U\+[^;]+",[b for b in open(glob.glob(f'{F}/{arq.split("/")[0]}/index.css')[0]).read().split('@font-face') if re.search(r'files/[a-z-]+-'+('sans-' if 0 else '')+'(?<!latin-)'+parte+r'-(wght|wdth)-normal',b) and (parte!='latin' or 'latin-ext' not in b)][0]).group(0)
            css+=f"@font-face{{font-family:{nome};src:{b64(open(p,'rb').read())};font-weight:100 900;{extra}font-display:swap;unicode-range:{r}}}\n"
    open(O+saida,'w').write(css);print(saida,len(css)//1024,'KB')
latina('Sofia','sofia-sans/files/sofia-sans-PARTE-wght-normal.woff2','sofia.css')
latina('Geo','geologica/files/geologica-PARTE-wght-normal.woff2','geologica.css')
latina('Arq','archivo/files/archivo-PARTE-wdth-normal.woff2','archivo.css','font-stretch:62% 125%;')
def usadas(l):
    d=json.load(open(R+l+'.json'));t=json.dumps([d[k] for k in ('nav','hero','cliente','recursos','equipe','social','pricing','faq','chamada','footer','cookies')]+[d['modelos']['nav']],ensure_ascii=False)+open(A+'/conversa.json').read()
    return {ord(c) for c in t}
u=usadas('ar-SA')|set(range(0x600,0x660));b,n=recorta(f'{F}/noto-sans-arabic/files/noto-sans-arabic-arabic-wght-normal.woff2',[c for c in u if c>0x5ff])
open(O+'arabe.css','w').write(f"@font-face{{font-family:Arabe;src:{b64(b)};font-weight:100 900;font-display:swap;unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC}}\n");print('arabe',len(b)//1024)
u={c for c in usadas('ja-JP') if c>0x2fff}|{0x2026,0x201c,0x201d,0x30fc};css='';tot=0
for bl in open(f'{F}/noto-sans-jp/index.css').read().split('@font-face')[1:]:
    m=re.search(r'files/([\w.-]+)',bl);r=re.search(r'unicode-range:\s*([^;]+)',bl).group(1);cs=set()
    for x in r.split(','):
        a=x.strip()[2:].split('-');cs|=set(range(int(a[0],16),int(a[-1],16)+1))
    q=sorted(cs&u)
    if not q: continue
    b,n=recorta(f'{F}/noto-sans-jp/files/{m.group(1)}',q);tot+=len(q)
    css+=f"@font-face{{font-family:Jap;src:{b64(b)};font-weight:100 900;font-display:swap;unicode-range:{','.join('U+%X'%c for c in q)}}}\n";u-=set(q)
open(O+'japones.css','w').write(css);print('japones',tot,'letras',len(css)//1024,'KB; faltam',''.join(map(chr,sorted(u)))[:40])
