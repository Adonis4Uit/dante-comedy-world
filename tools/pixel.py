"""Font, mattonelle, interfaccia ed effetti disegnati pixel per pixel. Scrive i PNG in assets/."""
import os, random
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
PAL = dict(k='000000', w='fcfcfc', s='f8b888', S='c87048', r='d82800', R='881400', g='00a800', G='005800', y='f8d838',
           o='e48418', b='7c4000', B='c88040', d='3c3c50', l='a0a0a8', c='a4e4fc', u='0078f8', n='181868', p='f878c8',
           m='a80070', v='6840ac', t='008078', e='f0e0b0', x='54341c', q='2c1c3c', z='20303c')
RGB = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for k, v in PAL.items()}

def img(w, h): return Image.new('RGBA', (w, h), (0, 0, 0, 0))
def art(rows):
    rows = [r for r in rows.strip('\n').split('\n')]
    im = img(max(map(len, rows)), len(rows))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in RGB: im.putpixel((x, y), RGB[c])
    return im
def out(name, im):
    p = os.path.join(ROOT, name + '.png'); os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p)

# ---------------------------------------------------------------- font 8x8
G = {
 '!': '18181818180018', '"': '66664400000000', "'": '18183000000000', '(': '0c18303030180c', ')': '30180c0c0c1830',
 ',': '00000000181830', '-': '0000007e000000', '.': '00000000001818', '/': '060c0c18303060',
 '0': '384cc6c6c66438', '1': '1838181818187e', '2': '7cc60e3c78e0fe', '3': '7e0c183c06c67c', '4': '1c3c6cccfe0c0c', '5': 'fcc0fc0606c67c',
 '6': '3c60c0fcc6c67c', '7': 'fec60c18303030', '8': '78c4e4789e867c', '9': '7cc6c67e060c78', ':': '00181800181800', ';': '00181800181830',
 '?': '7cc60e1c380038',
 'A': '386cc6c6fec6c6', 'B': 'fcc6c6fcc6c6fc', 'C': '3c66c0c0c0663c', 'D': 'f8ccc6c6c6ccf8', 'E': 'fec0c0fcc0c0fe', 'F': 'fec0c0fcc0c0c0',
 'G': '3e60c0cec6663e', 'H': 'c6c6c6fec6c6c6', 'I': '7e18181818187e', 'J': '1e060606c6c67c', 'K': 'c6ccd8f0f8dcce', 'L': '6060606060607e',
 'M': 'c6eefefed6c6c6', 'N': 'c6e6f6fedecec6', 'O': '7cc6c6c6c6c67c', 'P': 'fcc6c6c6fcc0c0', 'Q': '7cc6c6c6decc7a', 'R': 'fcc6c6cef8dcce',
 'S': '78ccc07c06c67c', 'T': '7e181818181818', 'U': 'c6c6c6c6c6c67c', 'V': 'c6c6c6ee7c3810', 'W': 'c6c6d6fefeeec6', 'X': 'c6ee7c387ceec6',
 'Y': '6666663c181818', 'Z': 'fe0e1c3870e0fe',
 '«': '00003366cc6633', '»': '0000cc663366cc', '…': '0000000000dbdb', '*': '10107c38386c44', '♥': '006cfefe7c3810', '+': '0018187e181800',
 '%': '62640c18306646', '#': '6cfe6c6cfe6c00', '@': '7cc6dedcc07c00', '&': '386c3876dccc76', '©': '3c429da1a19d423c', '_': '000000000000fe',
}
G['À'] = '30386cc6c6fec6c6'; G['È'] = '30fec0c0fcc0c0fe'; G['É'] = '18fec0c0fcc0c0fe'; G['Ì'] = '307e18181818187e'; G['Ò'] = '307cc6c6c6c6c67c'; G['Ù'] = '30c6c6c6c6c6c67c'
ORDER = " !\"'(),-./0123456789:;?ABCDEFGHIJKLMNOPQRSTUVWXYZÀÈÉÌÒÙ«»…*♥+%_#@&©"
f = img(128, 40)
for i, c in enumerate(ORDER):
    h = G.get(c)
    if not h: continue
    for y in range(len(h) // 2):
        b = int(h[y * 2:y * 2 + 2], 16)
        for x in range(8):
            if b >> (7 - x) & 1: f.putpixel(((i % 16) * 8 + x, (i >> 4) * 8 + y), RGB['w'])
out('ui/font', f)

# ---------------------------------------------------------------- mattonelle
def cobble(seed, n, edge, mid, hi, lo, size=32, thr=1.35):
    """Pietre a incastro che si ripetono senza giunture su 32x32."""
    rr = random.Random(seed); pts = []
    while len(pts) < n:
        p = (rr.random() * size, rr.random() * size)
        if all(min(abs(p[0] - q[0]), size - abs(p[0] - q[0])) ** 2 + (1.25 * min(abs(p[1] - q[1]), size - abs(p[1] - q[1]))) ** 2 > (size * size / n) * .55 for q in pts): pts.append(p)
    im = img(size, size)
    def ds(x, y):
        r = []
        for i, (a, b) in enumerate(pts):
            dx = min(abs(x - a), size - abs(x - a)); dy = min(abs(y - b), size - abs(y - b)) * 1.25
            r.append(((dx * dx + dy * dy) ** .5, i))
        r.sort(); return r
    cell = {}
    for y in range(size):
        for x in range(size):
            r = ds(x + .5, y + .5); cell[x, y] = -1 if r[1][0] - r[0][0] < thr else r[0][1]
    for (x, y), c in cell.items():
        if c < 0: col = edge
        elif cell[x, (y - 1) % size] < 0 or cell[(x - 1) % size, y] < 0: col = hi
        elif cell[x, (y + 1) % size] < 0 or cell[(x + 1) % size, y] < 0: col = lo
        else: col = mid
        im.putpixel((x, y), RGB[col])
    return im
def bricks(edge, mid, hi, lo, bw=16, bh=8, size=32):
    im = img(size, size)
    for y in range(size):
        r = y // bh; off = (r % 2) * bw // 2
        for x in range(size):
            u = (x + off) % bw; v = y % bh
            col = edge if v == bh - 1 or u == bw - 1 else hi if v == 0 or u == 0 else lo if v == bh - 2 or u == bw - 2 else mid
            im.putpixel((x, y), RGB[col])
    return im
FR = [4, 6, 5, 3, 5, 7, 5, 4, 3, 5, 6, 4, 5, 3, 4, 6, 7, 5, 3, 4, 5, 3, 6, 5, 4, 6, 4, 3, 5, 7, 5, 3]
def fringe(base, top, hi, dark, fr=FR, edge='k'):
    im = base.copy()
    for x, oy in [(x, oy) for x in range(32) for oy in (0, 16)]:
        h = fr[x]
        for y in range(h + 1):
            im.putpixel((x, y + oy), RGB[edge if y == 0 or y == h else hi if y == 1 or (y == 2 and x % 3 == 0) else dark if y == h - 1 else top])
    return im
FLAT = [4] * 32
SNOW = [5, 6, 7, 7, 6, 5, 4, 4, 4, 5, 6, 7, 8, 8, 7, 6, 5, 4, 4, 5, 6, 6, 5, 4, 4, 5, 6, 7, 7, 6, 5, 5]
def cloud():
    fill = img(32, 32)
    for y in range(32):
        for x in range(32): fill.putpixel((x, y), RGB['w'])
    for (cx, cy, r) in [(7, 9, 5), (22, 14, 6), (12, 25, 5), (29, 28, 4)]:
        for y in range(32):
            for x in range(32):
                dx, dy = x - cx, y - cy; d = (dx * dx + dy * dy) ** .5
                if r - .6 < d < r + .5 and dy > 0 and dx > -3: fill.putpixel((x, y), RGB['c'])
    t = fill.copy()
    bump = [3, 2, 1, 0, 0, 0, 1, 2, 3, 4, 3, 2, 1, 1, 0, 0, 0, 0, 1, 1, 2, 3, 4, 3, 2, 1, 1, 1, 2, 3, 4, 4]
    for x, oy in [(x, oy) for x in range(32) for oy in (0, 16)]:
        for y in range(bump[x]): t.putpixel((x, y + oy), (0, 0, 0, 0))
        t.putpixel((x, bump[x] + oy), RGB['k'])
        n = max(bump[x - 1], bump[(x + 1) % 32])
        for y in range(bump[x], n): t.putpixel((x, y + oy), RGB['k'])
    return t, fill
B = {}
c_t, c_f = cloud(); B['paradiso'] = (c_t, c_f)
def bio(name, base, *fr): B[name] = (fringe(base, *fr) if fr else base, base)
bio('selva', cobble(3, 11, 'k', 'b', 'B', 'x'), 'g', 'y', 'G')
bio('acheronte', cobble(8, 9, 'k', 'd', 'l', 'n'), 'l', 'w', 'd', SNOW)
bio('limbo', bricks('k', 'l', 'w', 'd'), 'g', 'y', 'G')
bio('lussuria', cobble(21, 10, 'k', 'm', 'p', 'q'), 'p', 'w', 'm')
bio('gola', cobble(5, 13, 'x', 'b', 'S', 'x'), 'v', 'p', 'm', SNOW)
bio('avarizia', bricks('k', 'o', 'y', 'b', 16, 8), 'y', 'w', 'o', FLAT)
bio('dite', bricks('k', 'R', 'r', 'q', 16, 8), 'd', 'l', 'k', FLAT)
bio('malebolge', cobble(13, 9, 'k', 'q', 'v', 'k'), 'r', 'y', 'R', SNOW)
bio('cocito', cobble(30, 7, 'u', 'c', 'w', 'u', 32, 1.0), 'w', 'w', 'c', SNOW)
for n, (t, fl) in B.items(): out(f'tiles/{n}_top', t); out(f'tiles/{n}_fill', fl)

# Passerelle sottili 48x8 (sinistra, centro, destra)
def plank(edge, mid, hi, lo, knots=True):
    im = img(48, 8)
    for x in range(48):
        for y in range(8):
            if (x in (0, 47)) and y in (0, 7): continue
            col = edge if y in (0, 7) or x in (0, 47) else hi if y == 1 else lo if y >= 5 else mid
            if knots and y in (2, 3, 4) and x % 16 == 15: col = edge
            if knots and y == 3 and x % 16 in (5, 6, 10): col = lo
            im.putpixel((x, y), RGB[col])
    return im
out('tiles/pass_legno', plank('k', 'B', 'e', 'b')); out('tiles/pass_pietra', plank('k', 'l', 'w', 'd')); out('tiles/pass_ghiaccio', plank('k', 'c', 'w', 'u', False))
out('tiles/pass_ferro', plank('k', 'R', 'r', 'q')); out('tiles/pass_oro', plank('k', 'y', 'w', 'o'))
def puff(w, dotted=False):
    im = img(w, 12); n = w // 8
    for y in range(12):
        for x in range(w):
            ins = False
            for i in range(n):
                cx = 4 + i * 8; r = 5.2 if i % 2 else 4.4; cy = 5.4 if i % 2 else 6.2
                if (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 < r * r: ins = True
            if ins: im.putpixel((x, y), RGB['w'])
    src = im.copy()
    for y in range(12):
        for x in range(w):
            if src.getpixel((x, y))[3]:
                edge = any(not (0 <= x + a < w and 0 <= y + b < 12) or not src.getpixel((x + a, y + b))[3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                if edge: im.putpixel((x, y), RGB['u' if dotted else 'k'] if not dotted or (x + y) % 2 else (0, 0, 0, 0))
                elif y > 7: im.putpixel((x, y), RGB['c'])
    return im
out('tiles/nuvola', puff(32)); out('tiles/nuvola2', puff(32, True))

out('tiles/spine0', art("""
......k.........
.....kpk....k...
..k...k....kGk..
.kGk.kGk...kGgk.
.kgGk.kGk.kGk...
..kGGkkGkkGk..k.
k..kkGGGGGk..kGk
Gk.k.kGgGk.kkGk.
gGkGkkGGkkkGGk.k
kGGkGGkkGGGGk.kG
.kkGGkGGkkkGkkGk
kGGgkGGgGGkkGGk.
GgkkGGkkkGGGgkGk
kkGGkkGGGkkkGGkG
kGGkGGkkGGgGkkGG
GGkGGkGGkkGGGGkk"""))
def spikes(a, b, c):
    im = img(16, 16)
    for i in range(2):
        for y in range(16):
            h = (y + 1) // 4
            for x in range(-h - 1, h + 2):
                X = i * 8 + 4 + x
                if 0 <= X < 16: im.putpixel((X, y), RGB['k' if abs(x) == h + 1 or y == 0 else c if x < 0 else a if x == 0 else b])
    return im
out('tiles/spine1', spikes('l', 'd', 'w')); out('tiles/spine2', spikes('c', 'u', 'w'))
# Acqua: due fotogrammi di superficie e il fondo
for i in range(2):
    im = img(16, 16)
    for x in range(16):
        import math
        h = 3 + round(1.4 * math.sin((x + i * 8) / 16 * 2 * math.pi))
        for y in range(h, 16): im.putpixel((x, y), RGB['w' if y == h else 'c' if y == h + 1 else 'u' if y < h + 5 else 'n'])
    for x in range(3, 8): im.putpixel(((x + i * 8) % 16, 11), RGB['u'])
    out(f'tiles/acqua{i}', im)
    lava = im.copy()
    mp = {RGB['w']: RGB['w'], RGB['c']: RGB['y'], RGB['u']: RGB['o'], RGB['n']: RGB['r']}
    for y in range(16):
        for x in range(16):
            p = im.getpixel((x, y)); lava.putpixel((x, y), mp.get(p, p))
    out(f'tiles/lava{i}', lava)
f = img(16, 16)
for y in range(16):
    for x in range(16): f.putpixel((x, y), RGB['n'])
for x, y in ((3, 4), (4, 4), (5, 4), (11, 10), (12, 10), (13, 10)): f.putpixel((x, y), RGB['u'])
out('tiles/acquaf', f)
# Blocco crepato: lo rompe solo la terzina
br = bricks('k', 'S', 's', 'b', 16, 8).crop((0, 0, 16, 16))
for x, y in ((8, 0), (7, 1), (7, 2), (8, 3), (9, 4), (9, 5), (8, 6), (7, 7), (6, 8), (6, 9), (7, 10), (8, 11), (8, 12), (9, 13), (10, 14), (10, 9), (11, 8), (4, 10), (3, 11)): br.putpixel((x, y), RGB['k'])
out('tiles/crepa', br)

# ---------------------------------------------------------------- interfaccia ed effetti
out('ui/cuore1', art(""".kk..kk.
krrkkrrk
krwrrrrk
krrrrrrk
krrrrrRk
.krrrRk.
..krRk..
...kk..."""))
out('ui/cuore0', art(""".kk..kk.
kddkkddk
kdkkkkdk
kdkkkkdk
kdkkkkdk
.kdkkdk.
..kddk..
...kk..."""))
out('ui/cursore', art("""kk......
kyyk....
kyyyyk..
kywwwyyk
kyyyyk..
kyyk....
kk......"""))
out('ui/avanti', art("""kkkkkkk
kwwwwwk
.kwwwk.
..kwk..
...k..."""))
for i, r in enumerate([3, 6, 8]):
    im = img(20, 20)
    for y in range(20):
        for x in range(20):
            d = ((x - 9.5) ** 2 + (y - 9.5) ** 2) ** .5
            if i < 2 and d < r: im.putpixel((x, y), RGB['w' if d < r - 1.6 else 'l'])
            if i == 2 and r - 2 < d < r and (x + y) % 3: im.putpixel((x, y), RGB['l'])
    out(f'fx/fumo{i}', im)
for i, s in enumerate(["""...w...
...w...
...y...
wwywyww
...y...
...w...
...w...""", """w.....w
.y...y.
..o.o..
.......
..o.o..
.y...y.
w.....w"""]): out(f'fx/scintilla{i}', art(s))
out('fx/goccia', art(""".k.
kck
cwc
kuk
.k."""))
out('fx/foglia', art(""".kk.
kgGk
kGgk
.kk."""))
out('fx/onda0', art("""..kkkk....
.kwwwwkk..
kwwyyywwk.
kwyooyywwk
kwyooyywwk
kwwyyywwk.
.kwwwwkk..
..kkkk...."""))
out('fx/chiave0', art(""".kkkk........
kyyyykkkkkkk.
kykkykyyyyyyk
kykkykkkykyk.
kyyyyk.kykyk.
.kkkk...k.k.."""))
out('fx/aureola0', art("""....kkkkkk....
..kkyyyyyykk..
.kyywwyyyyyyk.
kyykkkkkkkkyyk
kyk........kyk
kyykkkkkkkkyyk
.kyyyyyyyyyyk.
..kkyyyyyykk..
....kkkkkk...."""))
out('fx/aureola1', art("""..kk..
.kyyk.
kywyyk
kykkyk
kykkyk
kykkyk
kykkyk
kyyyyk
.kyyk.
..kk.."""))
out('fx/piuma', art("""..kk
.kwk
kwlk
kwk.
klk.
k..."""))
out('fx/nota', art("""...kkkkk
...kyyyk
...kkkyk
...k.kyk
.kkk.kyk
kyykkyyk
kyykkyyk
.kk..kk."""))
out('fx/forca', art(""".kkkk.......
kllllkkkkkk.
.kkkkbbbbbbk
kllllkkkkkk.
.kkkkbk.....
kllllk......
.kkkk......."""))
out('fx/terra', art("""......kk......
.....kwwk.....
..k..kwlk..k..
.kwk.kllk.kwk.
kwllkklllkkllk
kwllllllllllwk
kllllddddllllk
kddddddddddddk"""))
out('icone/toppa', art("""
..kkkkkkkkkkkk..
.kppppppppppppk.
kpkkppkkkkppkkpk
kpkkpkyyyykpkkpk
kpppkykkkkykpppk
kpppkyyyyyykpppk
kppppkkkkkkppppk
kpppppkwwkpppppk
kppppkwwwwkppppk
kpppkwwkkwwkpppk
kpppkwwwwwwkpppk
kppkwwkkkkwwkppk
kpkkkkkppkkkkkpk
kpkkppppppppkkpk
.kppppppppppppk.
..kkkkkkkkkkkk.."""))
out('icone/pagina', art("""
................
..kkkkkkkkkk....
..kwwwwwwwwkk...
..kwwwwwwwwkwk..
..kwkkkkkwwkkkk.
..kwwwwwwwwwwwk.
..kwkkkkkkkkkwk.
..kwwwwwwwwwwwk.
..kwkkkkkkkkwwk.
..kwwwwwwwwwwwk.
..kwkkkkkkkkkwk.
..kwwwwwwwwwwwk.
..kwkkkkwwwwwwk.
..kewewewewewek.
..kkkkkkkkkkkkk.
................"""))
out('fx/plettro', art(""".kkkkkk.
kyyyyyyk
kywwyyyk
kyyyyyyk
.kyyyyk.
.kyyyyk.
..kyyk..
...kk..."""))
print('ok')

# ---------------------------------------------------------------- libri volanti: due battiti d'ali e quello già aperto
def libro(ala):
    im = img(24, 18)
    corpo = art("""
.kkkkkkkkkkkk.
kRrrrrrrrrrRkk
kRryrrrrrryrkw
kRrrryyyyrrrkw
kRrryrrrryrrkw
kRryrryyrryrkw
kRryrryyrryrkw
kRrryrrrryrrkw
kRrrryyyyrrrkw
kRryrrrrrryrkw
kRrrrrrrrrrRkk
.kkkkkkkkkkkk.""")
    su = art("""
.kk.....
kwwk....
kwwwk...
.kwwwk..
kwwwwwk.
.kwwwwwk
..kwllwk
...kkkk.""")
    giu = art("""
...kkkk.
..kwllwk
.kwwwwwk
kwwwwwk.
.kwwwk..
kwwwk...
kwwk....
.kk.....""")
    a = su if ala else giu; y = 0 if ala else 7
    im.paste(a, (0, y), a); b = a.transpose(Image.FLIP_LEFT_RIGHT); im.paste(b, (16, y), b); im.paste(corpo, (5, 3), corpo)
    return im
out('fx/libro0', libro(1)); out('fx/libro1', libro(0))
out('fx/libro2', art("""
.kkkkkkkk.kkkkkkkk..
keeeeeeeekeeeeeeeek.
kellllleekeellllle k
keeeeeeeekeeeeeeeek.
kelllleeekellllleek.
keeeeeeeekeeeeeeeek.
kellllleekeelllleek.
keeeeeeeekeeeeeeeek.
kRRRRRRRRkRRRRRRRRk.
.kkkkkkkkkkkkkkkkk..""".replace('e k', 'ek.')))

# ---------------------------------------------------------------- libro cattivo: si è appena capito che non era un libro
def cattivo(aperto):
    su = """
...kkkkkkkkkkkkkkkk...
..kmmmmmmmmmmmmmmmmk..
.kmmwwwkmmmmmwwwkmmmk.
.kmmwwkkmmmmmwwkkmmmk.
.kmmmmmmmmmmmmmmmmmmk.
.kkkkkkkkkkkkkkkkkkkk.
.kwwkwwkwwkwwkwwkwwkk.
.kkwkkwkkwkkwkkwkkwkk."""
    bocca = """
..kRRRRRRRRRRRRRRRRk..
..kRRpppppppppppRRRk..
..kRpppppppppppppRRk..
..kRRRRRRRRRRRRRRRRk.."""
    giu = """
.kkwkkwkkwkkwkkwkkwkk.
.kwwkwwkwwkwwkwwkwwkk.
.kkkkkkkkkkkkkkkkkkkk.
.kmmmmmmmmmmmmmmmmmmk.
..kkkkkkkkkkkkkkkkkk.."""
    return art(su + (bocca if aperto else '') + giu)
out('fx/cattivo0', cattivo(True)); out('fx/cattivo1', cattivo(False))

# ---------------------------------------------------------------- dettagli dentro i muri
out('tiles/dettaglio_paradiso', art("""
................
....llllllll....
...lkkkkkkkkl...
..lkccccwwcckl..
..lkccccwwwckl..
..lkcccccccckl..
..lkccwwccccckl.
..lkcwwwwccckl..
..lkcccccccckl..
..lkcccccccckl..
..lkccccccwwkl..
..lkkkkkkkkkkl..
..llllllllllll..
...llllllllll...
................
................"""))
out('tiles/dettaglio_selva', art("""
................
................
.....eeeeee.....
...eekkkkkkee...
..eekkeeeekkee..
..ekkekkkkekke..
..ekekkeekkeke..
..ekekekkekeke..
..ekekkkekkeke..
..ekkekkkkekke..
..eekkeeeekkkee.
...eekkkkkkkkee.
.....eeeeeeeee..
................
................
................"""))
out('tiles/dettaglio_acheronte', art("""
................
................
....llllllll....
...llllllllll...
..llllllllllll..
..lkkkllllkkkl..
..lkokkllkkokl..
..lkkkkllkkkkl..
..llkkllllkkll..
..lllllkklllll..
...llllkkllll...
....llllllll....
....lklklklk....
....lklklklk....
.....l.l.l......
................"""))

