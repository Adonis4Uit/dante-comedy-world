"""Monete, armi e aspetti alternativi. Ogni variante sta in assets/var/<cosa>/<nome>/<n>.png: le vecchie non si cancellano mai."""
import math, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
PAL = dict(k='000000', w='fcfcfc', s='f8b888', S='c87048', r='d82800', R='881400', g='00a800', G='005800', y='f8d838', o='e48418', b='7c4000', B='c88040', d='3c3c50',
           l='a0a0a8', c='a4e4fc', u='0078f8', n='181868', p='f878c8', m='a80070', v='6840ac', t='008078', e='f0e0b0', x='54341c', q='2c1c3c', z='20303c')
C = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for k, v in PAL.items()}; N = (0, 0, 0, 0)
def img(w, h): return Image.new('RGBA', (w, h), N)
def art(s):
    r = s.strip('\n').split('\n'); im = img(max(map(len, r)), len(r))
    for y, q in enumerate(r):
        for x, c in enumerate(q):
            if c in C: im.putpixel((x, y), C[c])
    return im
def out(p, im): f = f'{R}/{p}.png'; os.makedirs(os.path.dirname(f), exist_ok=True); im.save(f)
def bordo(im, c='k'):
    o = img(im.width + 2, im.height + 2); o.paste(im, (1, 1)); a = o.copy()
    for y in range(o.height):
        for x in range(o.width):
            if not o.getpixel((x, y))[3] and any(0 <= x + i < o.width and 0 <= y + j < o.height and o.getpixel((x + i, y + j))[3] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))): a.putpixel((x, y), C[c])
    return a
def disco(d, orlo, dentro, luce, ombra, stemma, cs, hs=None):
    """Faccia tonda d x d senza contorno nero, con luce in alto a sinistra e stemma al centro."""
    im = img(d, d); m = (d - 1) / 2
    for y in range(d):
        for x in range(d):
            r = math.hypot(x - m, y - m)
            if r > d / 2 - .1: continue
            c = dentro
            if r > d / 2 - 1.6: c = luce if x + y < d - 3 else ombra if x + y > d + 3 else orlo
            im.putpixel((x, y), C[c])
    if stemma:
        s = stemma.strip('\n').split('\n'); ox = round((d - max(map(len, s))) / 2); oy = round((d - len(s)) / 2)
        for j, q in enumerate(s):
            for i, ch in enumerate(q):
                if ch == 'X': im.putpixel((ox + i, oy + j), C[cs])
                elif ch == '+': im.putpixel((ox + i, oy + j), C[hs or luce])
    return im
def gira(faccia, dietro, taglio, larghezze=(14, 10, 6, 2, 6, 10)):
    """Sei pose di una moneta che gira: di fronte, di tre quarti, di taglio, dal rovescio."""
    L = []
    for i, w in enumerate(larghezze):
        f = faccia if i < 3 else dietro; h = f.height
        if w <= 2: im = img(2, h); [im.putpixel((x, y), C[taglio[x]]) for x in range(2) for y in range(1, h - 1)]
        else: im = f.resize((w, h), Image.NEAREST)
        q = bordo(im); o = img(16, h + 2); o.paste(q, ((16 - q.width) // 2, 0)); L.append(o)
    return L
GIGLIO = """
....XX....
...XXXX...
.X.XXXX.X.
XX..XX..XX
X.X.XX.X.X
.XXXXXXXX.
....XX....
..XXXXXX..
.X..XX..X.
"""
LETTERA = """
XXXX..
.X..X.
.X..X.
.X..X.
.X..X.
XXXX..
"""
STELLA = """
...X...
...X...
XXXXXXX
.XXXXX.
.XX.XX.
.X...X.
"""
def set_moneta(n, L):
    for i, im in enumerate(L): out(f'var/moneta/{n}/{i}', im)
# La moneta nuova: fiorino col giglio, che gira davvero.
F = gira(disco(14, 'o', 'y', 'w', 'B', GIGLIO, 'R'), disco(14, 'o', 'y', 'w', 'B', LETTERA, 'B'), 'yo')
for i, im in enumerate(F): out(f'ui/moneta{i}', im)
# La moneta di prima, com'era: faccia e rettangoli.
vecchia = Image.open(R + '/icone/fiorino.png').convert('RGBA') if not os.path.exists(R + '/var/moneta/classico/0.png') else Image.open(R + '/var/moneta/classico/0.png').convert('RGBA')
def rett(w):
    im = img(16, 16); a = 8 - w // 2
    for y in range(1, 15):
        for x in range(a - 1, a + w + 1): im.putpixel((x, y), C['k'])
    for y in range(2, 14):
        for x in range(a, a + w): im.putpixel((x, y), C['o' if x == a + w - 1 else 'y'])
    return im
set_moneta('classico', [vecchia, rett(8), rett(3), rett(8)])
out('icone/fiorino', F[0])
set_moneta('gettone', gira(disco(14, 'l', 'l', 'w', 'd', STELLA, 'r'), disco(14, 'l', 'l', 'w', 'd', LETTERA, 'n'), 'wl'))
vin = disco(14, 'd', 'k', 'l', 'd', "XXXX\nX++X\nX++X\nXXXX", 'r', 'y'); set_moneta('vinile', gira(vin, vin, 'dk'))
pl = art("""
..yyyyyyyyyy..
.ywwyyyyyyyyo.
yywyyyyyyyyyoo
yyyyyRRRRyyyoo
yyyyyRRRRyyyoo
yyyyyyRRyyyyoo
.yyyyyRRyyyoo.
.yyyyyyyyyyoo.
..yyyyyyyyoo..
..yyyyyyyyoo..
...yyyyyyoo...
....yyyyoo....
.....yyoo.....
......oo......
"""); set_moneta('plettro', gira(pl, pl, 'yo'))
ca = art("""
......bbbbbbb.
....bbBBBBBBBb
..bbBBeeeeeeBb
.bBBeeebbeeeBb
bBeeeeebbeeeBb
bBebbeeeeebeBb
bBebbeebbeeeBb
bBeeeeebbeBBb.
bBBBBBBBBBbb..
.bbbbbbbbb....
""")
def storta(im, g): return im.rotate(g, Image.NEAREST, expand=True)
L = []
for g, dy in ((0, 0), (10, 1), (0, 2), (-10, 1)):
    q = bordo(storta(ca, g)); o = img(18, 18); o.paste(q, ((18 - q.width) // 2, 16 - q.height - dy if q.height < 16 else 0)); L.append(o)
set_moneta('cantuccio', L)
L = []
for h in (4, 6, 8, 10, 8, 6):
    im = img(14, h)
    for y in range(h):
        for x in range(14):
            r = math.hypot((x - 6.5) / 7, (y - (h - 1) / 2) / (h / 2)); q = math.hypot((x - 6.5) / 4.2, (y - (h - 1) / 2) / max(.6, h / 2 - 2))
            if r <= 1.02 and q > 1: im.putpixel((x, y), C['w' if y < h / 3 and x < 7 else 'y' if y < h * .6 else 'o'])
    b = bordo(im); o = img(16, 16); o.paste(b, (0, (16 - b.height) // 2)); L.append(o)
set_moneta('aureolina', L)

# ---------- armi: solo l'aspetto, la forza non cambia ----------
penna = art("""
........ww
......wwwl
....wwwll.
..wwwll...
.wwll.....
ooo.......
oo........
""")
for i in range(2): q = bordo(penna if not i else penna.transpose(Image.FLIP_TOP_BOTTOM)); out(f'var/colpod/penne/{i}', q)
libro = art("""
RRRRRRRR
RrrrrrrR
RryyyyrR
RrrrrrrR
RrryyrrR
RrrrrrrR
eeeeeeee
RRRRRRRR
""")
for i in range(4): out(f'var/colpod/libretti/{i}', bordo(libro.rotate(90 * i, expand=True)))
goccia = art("""
...n...
..nun..
.nuuun.
nucuuun
nuuuuun
.nuuun.
..nnn..
""")
for i in range(2): out(f'var/colpod/inchiostro/{i}', goccia if not i else goccia.rotate(-90))
vd = disco(13, 'd', 'k', 'l', 'd', "XXXX\nX++X\nX++X\nXXXX", 'p', 'w').resize((13, 7), Image.NEAREST); ve = disco(13, 'd', 'k', 'l', 'd', "XXXX\nX++X\nX++X\nXXXX", 'p', 'w').resize((13, 9), Image.NEAREST)
out('var/aureola/vinile/0', bordo(vd)); out('var/aureola/vinile/1', bordo(ve.resize((7, 9), Image.NEAREST)))
pt = disco(13, 'o', 'y', 'w', 'B', "XX\nXX", 'b').resize((13, 7), Image.NEAREST); out('var/aureola/piatto/0', bordo(pt)); out('var/aureola/piatto/1', bordo(pt.resize((7, 9), Image.NEAREST)))
stel = art("""
......yy......
......yy......
.....yyyy.....
yyyyywwyyyyyyy
.oyyywwyyyyyo.
...oyyyyyyo...
...yyyooyyy...
..yyo....oyy..
..o........o..
"""); out('var/aureola/stella/0', bordo(stel)); out('var/aureola/stella/1', bordo(stel.resize((8, 9), Image.NEAREST)))
print('varianti fatte')
