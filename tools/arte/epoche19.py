"""Mette nel gioco i disegni della 0.1.19 (fogli tagliati da tools/arte/sandbox/foglio2d.py e facce19.py): 2.5D nel foglio s8, 16 bit in assets/hd, 8 bit rifatti da tools/otto.py. Uso: python3 tools/arte/epoche19.py CARTELLA"""
import json, os, sys
import numpy as np
from PIL import Image
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); A = R + '/assets/'; sys.path.insert(0, R + '/tools')
from otto import fai
def leggi(n, e): return Image.open(f'{D}/{n}{e}').convert('RGBA'), json.load(open(f'{D}/{n}.json'))
a, J = leggi('ep19', '.webp'); b, K = leggi('fa19', '.webp'); W = max(a.width, b.width); F = Image.new('RGBA', (W, a.height + 2 + b.height)); F.paste(a, (0, 0)); F.paste(b, (0, a.height + 2)); F.save(A + 'super/s8.webp', quality=92, method=6)
S = {k: v for k, v in json.load(open(A + 'super/super.json')).items() if v[0] != 8}
for k, v in J.items(): S[k] = [8, *v, 0, 0]
for k, (x, y, w, h) in K.items(): S[k] = [8, x, y + a.height + 2, w, h, 0, 0]
json.dump(S, open(A + 'super/super.json', 'w'), separators=(',', ':'))
V, G, Y = (0, 168, 0, 255), (248, 216, 56, 255), (228, 132, 24, 255)
for n in ('ep19_px', 'fa19_px'):
    im, J = leggi(n, '.png')
    for k, (x, y, w, h) in J.items():
        c = np.array(im.crop((x, y, x + w, y + h)))
        if k == 'epoche/verde': c[(c == G).all(-1)] = V
        if k == 'epoche/masso': z = c[h // 2:]; z[(z == V).all(-1)] = Y
        c = Image.fromarray(c)
        for r in ('hd/', ''): os.makedirs(A + r + os.path.dirname(k), exist_ok=True)
        c.save(A + 'hd/' + k + '.png', optimize=True); o = fai(c); o = o if isinstance(o, Image.Image) else Image.fromarray(o); o.save(A + k + '.png', optimize=True)
for n in ('studio', 'secoli', 'circuiti'):
    p = f'{D}/{n}.webp'; open(A + f'hd/sfondi/{n}.webp', 'wb').write(open(p, 'rb').read()); Image.open(p).convert('RGB').resize((320, 180), Image.LANCZOS).quantize(26, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').save(A + f'sfondi/{n}.png', optimize=True)
print(len(S), 'disegni 2.5D', F.size)
