"""Quattro oggetti rifatti (0.1.33): il fischietto sembrava un cavallo, il tappo un vaso, il cantuccio un biscotto rotondo, la collana d'aglio dei campanelli. python3 tools/arte/oggetti34.py CARTELLA
Nella cartella: d-<nome>.webp (dipinto, per 2.5D, 16 e 8 bit) e c-<nome>.webp (Rubber hose). Dopo: sedici31.py, superhd.py, super.py, cartone.py, build.py."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); A = R + '/assets/'; sys.path.insert(0, R + '/tools'); from otto import fai
PAL = dict(k='#000000', w='#fcfcfc', r='#d82800', R='#881400', y='#f8d838', o='#e48418', b='#7c4000', B='#c88040', d='#3c3c50', l='#a0a0a8', e='#f0e0b0', m='#c8c8d4', v='#a878a8'); USA = dict(fischietto='kwrRdlm', tappo='kbBeP', cantucci='kbBeP', aglio='kwbBev'); PAL['P'] = '#e8b060'
# per i punti grossi si parte dal disegno a china, che ha colori piatti; prima gli si toglie la faccia, che vive solo nella Rubber hose
FACCE = dict(fischietto=(.55, .52, .11, .27, (200, 200, 212)), tappo=(.49, .53, .29, .24, (246, 205, 130)), cantucci=(.53, .38, .11, .27, (236, 180, 100)), aglio=(.515, .745, .066, .13, (252, 248, 240)))
def muta(c, k):
    x, y, a, b, q = FACCE[k]; m = Image.new('RGBA', c.size); ImageDraw.Draw(m).ellipse(((x - a) * c.width, (y - b) * c.height, (x + a) * c.width, (y + b) * c.height), fill=(*q, 255)); e = ImageDraw.Draw(m)
    if k == 'cantucci':
        for u, v in ((.29, .56), (.47, .74), (.72, .5)): e.ellipse(((u - .1) * c.width, (v - .1) * c.height, (u + .1) * c.width, (v + .1) * c.height), fill=(124, 64, 0, 255)); e.ellipse(((u - .05) * c.width, (v - .07) * c.height, (u + .03) * c.width, (v - .01) * c.height), fill=(200, 128, 64, 255))
    r = c.copy(); r.alpha_composite(m); return r
col = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def piccolo(im, w, h, usa):
    C = np.array([col(PAL[k]) for k in usa], float); a = np.asarray(im.resize((w * 8, h * 8), Image.LANCZOS)).astype(float); m = a[..., 3] > 127; z = (((a[:, :, None, :3] - C) ** 2) * np.array([1, 1.25, .8])).sum(-1).argmin(-1); o = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        for x in range(w):
            s = np.s_[y * 8:y * 8 + 8, x * 8:x * 8 + 8]
            if m[s].mean() >= .45: n = np.bincount(z[s][m[s]], minlength=len(C)).astype(float); n[0] *= .8; o[y, x] = (*C[int(n.argmax())].astype(int), 255)
    p = np.pad(o, ((1, 1), (1, 1), (0, 0))); pieno = p[..., 3] > 0; p[nd.binary_dilation(pieno) & ~pieno] = (0, 0, 0, 255); return Image.fromarray(p)
S = json.load(open(A + 'super/super.json')); C = json.load(open(A + 'cartone/cartone.json')); N = list(USA); f4 = Image.new('RGBA', (400, 100)); q = S.get('icone/fischietto'); n = q[0] if q and q[0] > 44 else max(v[0] for v in S.values() if isinstance(v, list)) + 1; f5 = Image.new('RGBA', (960, 240))
for i, k in enumerate(N):
    W, H = Image.open(f'{A}hd/icone/{k}.png').size; d, c = (Image.open(f'{D}/{t}-{k}.webp').convert('RGBA') for t in 'dc'); m = muta(c, k); z = min((W - 2) / m.width, (H - 2) / m.height); p = piccolo(m, max(1, round(m.width * z)), max(1, round(m.height * z)), USA[k]); o = Image.new('RGBA', (W, H)); o.paste(p, ((W - p.width) // 2, (H - p.height + 1) // 2))
    if k != 'aglio': o.save(f'{A}hd/icone/{k}.png', optimize=True), fai(o).save(f'{A}icone/{k}.png', optimize=True)
    w, h = W * 2, H * 2; z = min(w / d.width, h / d.height); t = d.resize((round(d.width * z), round(d.height * z)), Image.LANCZOS); g = Image.new('RGBA', (w, h)); g.paste(t, ((w - t.width) // 2, (h - t.height) // 2)); f4.paste(g, (i * 100, 0)); S['icone/' + k] = [n, i * 100, 0, w, h, 0, 0]
    w, h = W * 2.5, H * 2.5; z = min(w / c.width, h / c.height) * 1.16; t = c.resize((round(c.width * z) * 2, round(c.height * z) * 2), Image.LANCZOS); f5.paste(t, (i * 240, 0)); C['f']['icone/' + k] = [0, i * 120, 0, t.width // 2, t.height // 2, round((t.width / 2 - w) / 2), round((t.height / 2 - h) / 2), 5]
f4.save(f'{A}super/s{n}.webp', quality=94, method=6)
if 'oggetti34' not in C['fogli']: C['fogli'].append('oggetti34')
for k in N: C['f']['icone/' + k][0] = C['fogli'].index('oggetti34')
f5.save(A + 'superhd/c_oggetti34.webp', quality=92, method=6); f5.resize((480, 120), Image.LANCZOS).save(A + 'cartone/oggetti34.webp', quality=93, method=6); json.dump(S, open(A + 'super/super.json', 'w'), separators=(',', ':')); json.dump(C, open(A + 'cartone/cartone.json', 'w'), separators=(',', ':')); print('fatto', n)
