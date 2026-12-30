"""Mattonelle dei dieci scenari nuovi della 0.1.9: si disegnano al doppio della definizione (64x64) e da lì nasce la versione a 8 bit (32x32)."""
import os, random
from PIL import Image, ImageDraw
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = R + '/assets/tiles/'; HD = R + '/assets/hd/tiles/'; os.makedirs(HD, exist_ok=True)
h = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
K = (0, 0, 0, 255)
def tela(c, w=64, a=64): return Image.new('RGBA', (w, a), h(c))
def salva(n, im, pal=16):
    im.save(HD + n + '.png', optimize=True); p = im.resize((im.width // 2, im.height // 2), Image.BOX); a = p.getchannel('A').point(lambda v: 255 if v > 127 else 0); q = p.convert('RGB').quantize(pal, dither=Image.Dither.NONE).convert('RGBA'); q.putalpha(a); q.save(A + n + '.png', optimize=True)
def pietre(d, cols, r, y0=0, bordo='000000', n=26, seme=1):
    random.seed(seme); P = []
    for _ in range(400):
        x, y, s = random.randrange(64), random.randrange(y0, 64), random.randrange(*r)
        if all(min(abs(x - a), 64 - abs(x - a)) ** 2 + min(abs(y - b), 99) ** 2 > ((s + t) * .82) ** 2 for a, b, t in P): P.append((x, y, s))
        if len(P) >= n: break
    for x, y, s in P:
        c = random.choice(cols)
        for ox in (-64, 0, 64):
            for oy in ((-64, 0, 64) if y0 == 0 else (0,)):
                X, Y = x + ox, y + oy
                if Y - s < y0 - 1: continue
                d.ellipse([X - s, Y - s * .82, X + s, Y + s * .82], fill=h(bordo)); d.ellipse([X - s + 2, Y - s * .82 + 2, X + s - 2, Y + s * .82 - 2], fill=h(c[0])); d.arc([X - s + 3, Y - s * .82 + 3, X + s - 3, Y + s * .82 - 3], 180, 290, fill=h(c[1]), width=2)
def mattoni(d, c, l, s, bh=16, bw=32, y0=0):
    for j in range(0, 64 - y0, bh):
        for i in range(-1, 3):
            x, y = i * bw + (j // bh % 2) * bw // 2, y0 + j; d.rectangle([x, y, x + bw - 1, y + bh - 1], fill=K); d.rectangle([x + 1, y + 1, x + bw - 2, y + bh - 2], fill=h(c)); d.line([x + 2, y + 2, x + bw - 3, y + 2], fill=h(l), width=2); d.line([x + 2, y + bh - 3, x + bw - 3, y + bh - 3], fill=h(s), width=2)
def tetti():
    f = tela('5c3a2c'); d = ImageDraw.Draw(f); mattoni(d, '7c5440', '9c7458', '4c2c20'); salva('tetti_fill', f)
    t = f.copy(); d = ImageDraw.Draw(t); d.rectangle([0, 0, 63, 27], fill=K)
    for j, y in enumerate((14, 4)):
        for i in range(-1, 5):
            x = i * 16 + (j % 2) * 8; d.rectangle([x, y, x + 15, y + 9], fill=h('c8502c')); d.ellipse([x, y + 3, x + 15, y + 15], fill=K); d.ellipse([x + 1, y + 2, x + 14, y + 13], fill=h('c8502c')); d.line([x + 3, y, x + 3, y + 9], fill=h('f08858'), width=2); d.line([x + 12, y, x + 12, y + 8], fill=h('8c2c14'), width=2)
    d.rectangle([0, 0, 63, 3], fill=h('e87848')); d.rectangle([0, 0, 63, 1], fill=K); salva('tetti_top', t)
def sabbia():
    f = tela('30101c'); d = ImageDraw.Draw(f); pietre(d, [('6c2c2c', '984840'), ('5c2430', '844050'), ('7c3c28', 'b06038')], (7, 13), seme=3); salva('sabbia_fill', f)
    t = f.copy(); d = ImageDraw.Draw(t); random.seed(4); d.rectangle([0, 0, 63, 15], fill=h('e8b458'))
    for x in range(0, 64, 2): y = 14 + int(3 * abs(((x / 16) % 2) - 1)) + random.randrange(3); d.rectangle([x, 12, x + 1, y], fill=h('c88838')); d.rectangle([x, y + 1, x + 1, y + 2], fill=K)
    for _ in range(40): x, y = random.randrange(64), random.randrange(3, 13); d.point([x, y], fill=h(random.choice(['fce0a0', 'c88838', 'fce0a0'])))
    d.rectangle([0, 0, 63, 1], fill=K); d.rectangle([0, 2, 63, 4], fill=h('fcdc90')); salva('sabbia_top', t)
def posta():
    f = tela('28201c'); d = ImageDraw.Draw(f)
    for i in (0, 32):
        for j in (0, 32): d.rectangle([i + 1, j + 1, i + 30, j + 30], fill=h('4c3428')); d.rectangle([i + 5, j + 5, i + 26, j + 26], fill=h('382420')); d.line([i + 1, j + 2, i + 30, j + 2], fill=h('70503c'), width=2); d.rectangle([i + 12, j + 14, i + 19, j + 17], fill=h('c89838'))
    salva('posta_fill', f); t = f.copy(); d = ImageDraw.Draw(t); d.rectangle([0, 0, 63, 19], fill=K)
    for i in range(4): d.rectangle([i * 16, 2, i * 16 + 14, 12], fill=h('b87840' if i % 2 else 'a86830')); d.line([i * 16, 3, i * 16 + 14, 3], fill=h('e0a868'), width=2); d.line([i * 16 + 3, 8, i * 16 + 10, 8], fill=h('80502c'))
    d.rectangle([0, 14, 63, 17], fill=h('d8a838')); d.line([0, 14, 63, 14], fill=h('fce890')); salva('posta_top', t)
def cucina():
    f = tela('381c10'); d = ImageDraw.Draw(f)
    for j in range(0, 64, 16): d.rectangle([0, j + 1, 63, j + 14], fill=h('6c3c20' if j % 32 else '7c4828')); d.line([0, j + 2, 63, j + 2], fill=h('a06838'), width=2); x = (j * 5) % 64; d.line([x, j + 1, x, j + 14], fill=K, width=2); d.ellipse([(x + 28) % 60, j + 6, (x + 28) % 60 + 5, j + 10], fill=h('4c2814'))
    salva('cucina_fill', f); t = f.copy(); d = ImageDraw.Draw(t); d.rectangle([0, 0, 63, 23], fill=K)
    for i in range(4): c, l = (('f0ece0', 'fcfcfc') if i % 2 else ('c83828', 'f07860')); d.rectangle([i * 16, 2, i * 16 + 15, 11], fill=h(c)); d.line([i * 16, 3, i * 16 + 15, 3], fill=h(l), width=2); c = 'c83828' if i % 2 else 'e0dccc'; d.rectangle([i * 16, 12, i * 16 + 15, 20], fill=h(c)); d.line([i * 16, 20, i * 16 + 15, 20], fill=h('881c14' if i % 2 else 'a8a494'))
    salva('cucina_top', t)
def miniera():
    f = tela('241810'); d = ImageDraw.Draw(f); pietre(d, [('584030', '806048'), ('4c3828', '6c543c'), ('644830', '8c6844')], (7, 12), seme=9); random.seed(5)
    for _ in range(9): x, y = random.randrange(6, 58), random.randrange(6, 58); d.polygon([(x, y - 4), (x + 5, y), (x, y + 5), (x - 4, y)], fill=h('e8b020')); d.point([x, y - 2], fill=h('fcf4b0')); d.line([x - 1, y - 2, x + 1, y - 2], fill=h('fcf4b0'))
    salva('miniera_fill', f); t = f.copy(); d = ImageDraw.Draw(t); d.rectangle([0, 0, 63, 17], fill=K)
    for i in range(0, 64, 32): d.rectangle([i + 1, 6, i + 30, 15], fill=h('8c5c30')); d.line([i + 1, 7, i + 30, 7], fill=h('b88048'), width=2); d.ellipse([i + 4, 9, i + 7, 12], fill=h('302018')); d.ellipse([i + 24, 9, i + 27, 12], fill=h('302018'))
    d.rectangle([0, 2, 63, 4], fill=h('a8a8b8')); d.line([0, 2, 63, 2], fill=h('e8e8f0')); salva('miniera_top', t)
def mercato():
    f = tela('200c14'); d = ImageDraw.Draw(f); mattoni(d, '6c2430', '943c44', '40101c', 16, 32); salva('mercato_fill', f); t = f.copy(); d = ImageDraw.Draw(t); d.rectangle([0, 0, 63, 23], fill=K); random.seed(8)
    for j, y in enumerate((2, 12)):
        x = -(j * 7)
        while x < 64: w = [16, 12, 18, 10, 8][(x + j * 3) % 5] if x >= 0 else 14; w = 16; d.rounded_rectangle([x, y, x + w - 2, y + 8], 3, fill=h(['a08878', '8c7468', 'b09888'][(x // 16 + j) % 3])); d.line([x + 3, y + 1, x + w - 6, y + 1], fill=h('d8c0a8'), width=2); x += w
    salva('mercato_top', t)
def giostra():
    f = tela('20103c'); d = ImageDraw.Draw(f)
    for i in range(-64, 64, 32): d.polygon([(i, 63), (i + 16, 63), (i + 80, 0), (i + 64, 0)], fill=h('48207c'))
    for i in (0, 32):
        for j in (0, 32): d.rectangle([i, j, i + 31, j + 31], outline=K); d.line([i + 1, j + 1, i + 30, j + 1], fill=h('7848b0')); [d.ellipse([i + a, j + b, i + a + 3, j + b + 3], fill=h('b088e0')) for a in (4, 24) for b in (4, 24)]
    salva('giostra_fill', f); t = f.copy(); d = ImageDraw.Draw(t); d.rectangle([0, 0, 63, 21], fill=K)
    for i in range(4): d.rectangle([i * 16, 2, i * 16 + 15, 9], fill=h('e83858' if i % 2 else 'fcf0e0')); d.line([i * 16, 3, i * 16 + 15, 3], fill=h('fc98a0' if i % 2 else 'fcfcfc'), width=2)
    d.rectangle([0, 11, 63, 19], fill=h('d8a020')); [(d.ellipse([i + 4, 12, i + 11, 18], fill=h('7c4800')), d.ellipse([i + 5, 12, i + 10, 17], fill=h('fcf8b0' if i % 32 else 'fc80c0'))) for i in range(0, 64, 16)]; salva('giostra_top', t)
def pista():
    f = tela('183058'); d = ImageDraw.Draw(f); pietre(d, [('4078b0', '80b8e0'), ('3468a0', '68a0d0'), ('5088c0', '98d0f0')], (8, 13), seme=12, bordo='102040'); salva('pista_fill', f); t = f.copy(); d = ImageDraw.Draw(t); random.seed(2); d.rectangle([0, 0, 63, 15], fill=h('f4fcfc'))
    for x in range(0, 64, 4): y = 15 + random.randrange(8); d.rectangle([x, 12, x + 3, y], fill=h('c8e8f8')); d.rectangle([x, y + 1, x + 3, y + 2], fill=h('102040'))
    d.rectangle([0, 0, 63, 1], fill=K); salva('pista_top', t)
def amore():
    f = tela('3c1034'); d = ImageDraw.Draw(f); mattoni(d, '84245c', 'b8407c', '581444', 16, 32)
    for x, y in ((12, 8), (44, 40)): d.polygon([(x, y + 7), (x - 6, y), (x - 3, y - 4), (x, y - 1), (x + 3, y - 4), (x + 6, y)], fill=h('f878b8'))
    salva('amore_fill', f); t = f.copy(); d = ImageDraw.Draw(t); d.rectangle([0, 0, 63, 19], fill=K); d.rectangle([0, 2, 63, 9], fill=h('f8a0c8')); d.rectangle([0, 2, 63, 4], fill=h('fce0f0')); [d.pieslice([i, 2, i + 15, 17], 0, 180, fill=h('e85898')) for i in range(0, 64, 16)]; [d.arc([i, 2, i + 15, 17], 0, 180, fill=K) for i in range(0, 64, 16)]; salva('amore_top', t)
def silenzio():
    f = tela('283868'); d = ImageDraw.Draw(f); mattoni(d, '4860a0', '7088c8', '283c78', 32, 32); salva('silenzio_fill', f); t = f.copy(); d = ImageDraw.Draw(t); d.rectangle([0, 0, 63, 19], fill=K); d.rectangle([0, 2, 63, 15], fill=h('b8c8f0')); d.rectangle([0, 2, 63, 5], fill=h('f0f4fc')); [d.line([i, 6, i - 6, 15], fill=h('90a4d8')) for i in range(10, 70, 22)]; d.rectangle([0, 14, 63, 16], fill=h('e0b840')); salva('silenzio_top', t)
def pass3(n, corpo, luce, ombra, extra=None):
    im = Image.new('RGBA', (96, 16), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.rounded_rectangle([0, 0, 95, 13], 4, fill=K); d.rounded_rectangle([2, 2, 93, 11], 3, fill=h(corpo)); d.line([4, 3, 91, 3], fill=h(luce), width=2); d.line([4, 10, 91, 10], fill=h(ombra), width=2)
    if extra: extra(d)
    salva(n, im)
def tegola(d): [(d.rectangle([x, 2, x + 9, 11], fill=h('c8502c')), d.line([x + 2, 2, x + 2, 11], fill=h('f08858'), width=2), d.line([x + 10, 2, x + 10, 11], fill=K)) for x in range(3, 92, 11)]
def tenda(d): [d.rectangle([x, 2, min(93, x + 7), 11], fill=h('fcf0e0')) for x in range(10, 92, 16)]
def rotaia(d): [d.rectangle([x, 7, x + 5, 13], fill=h('7c5030')) for x in range(6, 92, 12)]
def bulbi(d): [d.ellipse([x, 5, x + 5, 10], fill=h('fcf8b0')) for x in range(8, 90, 12)]
if __name__ == '__main__':
    for f in (tetti, sabbia, posta, cucina, miniera, mercato, giostra, pista, amore, silenzio): f()
    pass3('pass_tegola', 'c8502c', 'f08858', '8c2c14', tegola); pass3('pass_tenda', 'd82840', 'f88890', '880c20', tenda); pass3('pass_mestolo', 'b0b0c0', 'f0f0fc', '686878'); pass3('pass_rotaia', 'a0a0b0', 'e8e8f8', '585868', rotaia); pass3('pass_luci', 'b83090', 'f890d8', '601048', bulbi); pass3('pass_busta', 'f0e0b8', 'fcfcf0', 'b09868')
    b = Image.new('RGB', (10 * 72, 144), (60, 60, 90))
    for i, n in enumerate(('tetti', 'sabbia', 'posta', 'cucina', 'miniera', 'mercato', 'giostra', 'pista', 'amore', 'silenzio')): b.paste(Image.open(HD + n + '_top.png').convert('RGB'), (i * 72, 4)); b.paste(Image.open(HD + n + '_fill.png').convert('RGB'), (i * 72, 72))
    b.save('/tmp/tile.png'); print('fatto')
