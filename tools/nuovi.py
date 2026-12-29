"""Pezzi piccoli dei livelli nuovi, disegnati pixel per pixel: righe di pagina, nuvole a cuore, pedane, ghiande, schiuma, icone."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from varianti import img, art, out, bordo, disco, C, R
from PIL import Image
# Una riga di pagina su cui si salta: carta, inchiostro e lettere finte.
im = img(48, 8)
for x in range(48):
    for y in range(8):
        if x in (0, 47) and y in (0, 7): continue
        im.putpixel((x, y), C['k' if y in (0, 7) or x in (0, 47) else 'w' if y < 5 else 'e'])
P = [0, 3, 0, 2, 4, 0, 3, 1, 0, 4, 2, 0, 3, 0, 4, 1]
for x in range(2, 46):
    q = P[x % 16]
    if x % 11 == 0: continue
    for y in range(q and 2, q + 1 if q else 0):
        if 1 < y < 6: im.putpixel((x, y), C['n'])
out('tiles/pass_riga', im)
im = img(48, 8)
for x in range(48):
    for y in range(8):
        if x in (0, 47) and y in (0, 7): continue
        im.putpixel((x, y), C['k' if y in (0, 7) or x in (0, 47) else 'w' if y == 1 else 'p' if y < 5 else 'm'])
for a in range(5, 48, 8):
    for x, y in ((a, 2), (a + 2, 2), (a, 3), (a + 1, 3), (a + 2, 3), (a + 1, 4)): im.putpixel((x, y), C['w'])
out('tiles/pass_cuori', im)
im = img(48, 8)
for x in range(48):
    for y in range(8):
        if x in (0, 47) and y in (0, 7): continue
        im.putpixel((x, y), C['k' if y in (0, 7) or x in (0, 47) else 'e' if y == 1 else 'S' if y < 4 else 'b'])
for a in range(3, 46, 6): im.putpixel((a, 2), C['e']); im.putpixel((a + 2, 3), C['x'])
out('tiles/pass_crosta', im)
out('tiles/dettaglio_limbo', art("""
................
.kkkkkkkkkkkkkk.
.kbbbbbbbbbbbbk.
.kbrkgkyukrrkbk.
.kbrkgkyukrrkbk.
.kbrkgkyukrrkbk.
.kbrkgkyukrrkbk.
.kbbbbbbbbbbbbk.
.kbbbbbbbbbbbbk.
.kbukrryykgvkbk.
.kbukrryykgvkbk.
.kbukrryykgvkbk.
.kbukrryykgvkbk.
.kbbbbbbbbbbbbk.
.kkkkkkkkkkkkkk.
................
"""))
out('tiles/dettaglio_lussuria', art("""
................
................
...kkkk..kkkk...
..krrrrkkrrrrk..
.krwwrrrrrrrrrk.
.krwrrrrrrrrrrk.
.krrrrrrrrrrRrk.
.krrrrrrrrrrRrk.
..krrrrrrrrRrk..
...krrrrrrRrk...
....krrrrRrk....
.....krrRrk.....
......krrk......
.......kk.......
................
................
"""))
out('tiles/dettaglio_gola', art("""
................
................
..kk............
.keekk..........
.keeeek.........
..kkeeek........
...kkeeek.......
.....keeek......
......keeek.....
.......keeekk...
........keeeek..
.........kkeeek.
...........keek.
............kk..
................
................
"""))
# Nuvola a cuore da cavalcare.
w, h = 40, 34; im = img(w, h)
def dentro(x, y):
    X = (x - 19.5) / 15.5; Y = -(y - 16) / 11; return (X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 * 1.6 <= .02
for y in range(h):
    for x in range(w):
        if dentro(x + 1.2 * math.sin(y * 1.1), y): im.putpixel((x, y), C['w' if (x - 10) ** 2 + (y - 10) ** 2 < 7 else 'm' if not dentro(x + 3, y + 4) else 'p'])
out('scena/nuvolacuore', bordo(im.crop(im.getbbox())))
out('fx/ghianda', art("""
...kk...
.kkbbkk.
kbxbxbbk
kkkkkkkk
kBeBBBBk
kBeBBBBk
.kBBBBk.
..kBBk..
...kk...
"""))
out('fx/schiuma', art("""
...kkkk....
.kkwwwwkk..
kwwwcwwwwk.
kwcwwwwcwwk
kwwwwcwwwwk
.kwwwwwwkk.
..kkkkkk...
"""))
for i in range(2):
    im = img(26, 6 - i * 3 + (i and 1))
    for x in range(26):
        for y in range(im.height): im.putpixel((x, y), C['k' if y == 0 or x in (0, 25) else 'w' if y == 1 else 'g' if i else 'r'])
    out(f'scena/pedana{i}', im)
# Porta di ferro che si apre con la pedana.
im = img(16, 16)
for x in range(16):
    for y in range(16): im.putpixel((x, y), C['k' if x in (0, 15) or y % 8 == 7 else 'l' if x in (2, 3) else 'd'])
for x, y in ((4, 3), (11, 3), (4, 11), (11, 11)): im.putpixel((x, y), C['w'])
out('tiles/portone', im)
# Scrivania volante.
im = img(52, 16)
for x in range(4, 48):
    for y in range(4, 8): im.putpixel((x, y), C['k' if y in (4, 7) or x in (4, 47) else 'S' if y == 5 else 'B'])
for a in (8, 34):
    for x in range(a, a + 10):
        for y in range(7, 14): im.putpixel((x, y), C['k' if y in (7, 13) or x in (a, a + 9) else 'b'])
    im.putpixel((a + 4, 10), C['y']); im.putpixel((a + 5, 10), C['y'])
A = im.copy(); ala = art("""
kk....
kwkk..
.kwwk.
.klwwk
..kkkk
"""); ali = ala.transpose(Image.FLIP_LEFT_RIGHT); A.paste(ala, (0, 0), ala); A.paste(ali, (46, 0), ali); out('scena/scrivania0', A)
im2 = im.copy(); g = ala.transpose(Image.FLIP_TOP_BOTTOM); im2.paste(g, (0, 7), g); g = ali.transpose(Image.FLIP_TOP_BOTTOM); im2.paste(g, (46, 7), g); out('scena/scrivania1', im2)
out('icone/giornale', art("""
.kkkkkkkkkkkkk..
.kwwwwwwwwwwwkk.
.kwkkkwkwkkkwklk
.kwwwwwwwwwwwklk
.kwddddddwwwwklk
.kwddddddwllwklk
.kwddddddwwwwklk
.kwddddddwllwklk
.kwwwwwwwwwwwklk
.kwllllwlllllwkk
.kwwwwwwwwwwwwk.
.kwlllllwllllwk.
.kwwwwwwwwwwwwk.
.kkkkkkkkkkkkkk.
"""))
out('icone/zampa', art("""
....kk...kk.....
...kook.kook....
...koookoookkk..
.kkkookkookkook.
kookkkkkkkkooook
koookoooookkook.
.kookooooooookk.
..kkooooooooook.
...koooooooooook
...koooowwooook.
....koowwwwook..
.....kkoooookk..
.......kkkkk....
"""))
out('icone/cartolina', art("""
kkkkkkkkkkkkkkkk
kwwwwwwwwwwwwwwk
kwccccccwwwrrrwk
kwccyyccwwwrwrwk
kwccyyccwwwrrrwk
kwgggggcwwwwwwwk
kwgGggggwwlllllk
kwgggGggwwwwwwwk
kwwwwwwwwwlllllk
kwwwwwwwwwwwwwwk
kkkkkkkkkkkkkkkk
"""))
out('icone/mod', art("""
.......kkk......
......kpppk.....
.kkkkkkpppkkkkk.
.kvvvvvvpvvvvvk.
.kvwvvvvvvvvvvk.
.kvvvvvvvvvvvkkk
.kvvvvvvvvvvkpppk
.kvvvvvvvvvvvpppk
.kvvvvvvvvvvkpppk
.kvvvvvvvvvvvkkk
.kvvvvvvvvvvvvk.
.kvvvkkkvvvvvvk.
.kkkkpppkkkkkkk.
"""))
# Brodo della Gola: la stessa acqua, ma bollita.
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets'); M = {C['w']: C['e'], C['c']: C['B'], C['u']: C['b'], C['n']: C['x']}
for n in ('0', '1', 'f'):
    q = Image.open(f'{R}/tiles/acqua{n}.png').convert('RGBA')
    for y in range(16):
        for x in range(16): p = q.getpixel((x, y)); q.putpixel((x, y), M.get(p, p))
    out(f'tiles/brodo{n}', q)
im = img(7, 9)
for x in range(7):
    for y in range(9):
        r = math.hypot(x - 3, (y - 4) * .8)
        if r < 3.6: im.putpixel((x, y), C['k' if r > 2.7 else 'y' if x < 4 else 'o'])
im.putpixel((2, 2), C['w']); out('ui/soldo', im)
print('pezzi nuovi fatti')

# ---------- 0.1.4: puntino, piccione infernale, aeroplanino grande ----------
out('icone/puntino', art("""
....ko..
...kyk..
..kkkk..
.kdddddk
kdwdddddk
kddddddk
kddddddk
.kddddk.
..kkkk..
"""))
out('comparse/piccione0', art("""
..r...r.........
..kk.kk.........
..kllllk........
.kkwkllk...kkk..
okllllllkkkllk..
.kkllllldddlk...
..kllldddddk....
...klllllkk.....
....kkkkk.......
....o..o........
"""))
out('comparse/piccione1', art("""
..r...r..kkk....
..kk.kk.kddk....
..kllllkddk.....
.kkwkllkdk......
okllllllkkkkk...
.kkllllllllllkk.
..klllllllkkk...
...klllllk......
....kkkkk.......
....o..o........
"""))
im = img(38, 13)
for y in range(12):
    a = 37 - y * 3
    for x in range(max(0, int(y * .9)), 38):
        # triangolo di carta: punta a destra, coda aperta
        t = 1 - x / 37
        if abs(y - 5) <= 6 * t * .92: im.putpixel((x, y), C['w' if y < 5 else 'l' if y < 7 else 'c'])
out('scena/aereo', bordo(im))

# ---------- 0.1.6: pavimenti nuovi e scarabocchi che si muovono ----------
def piano(nome, f):
    for parte in ('top', 'fill'):
        im = img(32, 32)
        for y in range(32):
            for x in range(32):
                c = f(x, y, parte == 'top')
                if c: im.putpixel((x, y), tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) + (255,))
        out(f'tiles/{nome}_{parte}', im)
def assi(a, b, c, orlo, su):
    def f(x, y, top):
        if top and y < 5: return '000000' if y in (0, 4) else su if y == 1 else orlo
        r = (y - (5 if top else 0)) // 8; k = (y - (5 if top else 0)) % 8; o = (x + r * 11) % 32
        return '000000' if k == 7 or o == 0 else c if k == 0 else b if (o * 3 + k * 5) % 13 == 0 or k == 6 else a
    return f
def mattoni(a, b, c, orlo, su):
    def f(x, y, top):
        if top and y < 4: return '000000' if y == 3 else su if y == 0 else orlo
        r = y // 8; k = y % 8; o = (x + (r & 1) * 8) % 16
        return '000000' if k == 7 or o == 15 else c if k == 0 or o == 0 else b if (x * 7 + y * 3) % 17 == 0 or k == 6 else a
    return f
def asfalto(x, y, top):
    if top and y < 4: return '000000' if y == 0 else 'f8d838' if (x // 8) % 2 == 0 and y < 3 else '585868'
    return '20202c' if (x * 5 + y * 11) % 23 == 0 else '484858' if (x * 3 + y * 7) % 19 == 0 else '303040'
piano('teatro', assi('8c4c1c', '6c3410', 'b87030', 'd82800', 'f87858')); piano('biblioteca', assi('5c3420', '442414', '80502c', 'c89850', 'f0d890')); piano('fogne', mattoni('3c5c40', '2c4430', '587c58', '78a860', 'b0e088')); piano('autogrill', asfalto)
from PIL import Image as _I
def mossa(n, m, k=2):
    a = _I.open(f'{R}/scena/{n}.png').convert('RGBA'); out(f'nemici/{m}0', a); b = img(a.width + k, a.height)
    for y in range(a.height): b.paste(a.crop((0, y, a.width, y + 1)), (round(k * (1 - y / a.height)), y))
    out(f'nemici/{m}1', b)
mossa('scaramostro', 'scaramostro'); mossa('scarauccello', 'scarauccello', 3); mossa('scarasole', 'scarasole', 3)
