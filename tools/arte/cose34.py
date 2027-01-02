"""Le ultime cose che in Rubber hose erano ancora disegni 2.5D ripassati a inchiostro (0.1.33): scala mobile, ciambella arrabbiata, bivio, segnale verde, crepa del tempo, tende, numerino, quadro, pezzi della chitarra, Pinocchio. python3 tools/arte/cose34.py CARTELLA (i disegni ritagliati e c.webp con le posizioni, da cose34/ del ramo arte). Dopo: superhd.py, super.py, cartone.py, build.py."""
import json, os, sys
import numpy as np
from PIL import Image
D = sys.argv[1]; A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets/'); J = json.load(open(f'{D}/c.webp')); S = json.load(open(A + 'super/super.json')); C = json.load(open(A + 'cartone/cartone.json')); F = C['f']
# nome di partenza -> nome nel gioco: due erano già a china e qui cambiano faccia
NUOVO = {'cosa29/ciambella0': 'cosa29/ciambella1', 'viaggi/segnale0': 'viaggi/segnale1'}
if 'cose34' not in C['fogli']: C['fogli'].append('cose34')
n = C['fogli'].index('cose34'); P = []; x = y = alta = 0
for k, (dx, dy, w, h, w0, h0) in J.items():
    if k in NUOVO: q = F[k]; ppt = w0 / (q[3] / 5); l0, t0 = q[5], q[6]
    else: q = S[k]; ppt = w0 / (q[3] / 4); l0, t0 = q[5] * 1.25, q[6] * 1.25
    u = 5 / ppt; l, t = l0 - dx * u, t0 - dy * u; W, H = w * u, h * u; im = Image.open(f"{D}/{k.replace('/', '_')}.webp").convert('RGBA')
    if 'scala' in k:  # i pezzi si affiancano: misure esatte, niente margini ai lati
        W = q[3] * 1.25; H = q[4] * 1.25; l = 0; t = 0
        if 'scalam' in k: H += 2; t = 2
        else: W += 5
    a = np.array(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; s = (max(2, round(W) * 2), max(2, round(H) * 2)); b = np.dstack([np.array(Image.fromarray(a[..., i]).resize(s, Image.LANCZOS)) for i in range(4)]); v = np.clip(b[..., 3:], 1, 255); b[..., :3] = np.clip(b[..., :3] * 255 / v, 0, 255); b[..., 3] = np.clip(b[..., 3], 0, 255); im = Image.fromarray(b.astype(np.uint8))
    if x + im.width > 2000: x = 0; y += alta + 4; alta = 0
    P.append((im, x, y)); F[NUOVO.get(k, k)] = [n, x // 2, y // 2, im.width // 2, im.height // 2, round(l), round(t), 5]; x += im.width + 4; x += x % 2; alta = max(alta, im.height + im.height % 2)
# la striscia dei gradini: denti d'ottone e ferro, disegnata qui perché deve ripetersi senza giunte
im = Image.new('RGBA', (320, 46), (70, 66, 74, 255)); p = im.load()
for X in range(320):
    for Y in range(46):
        if Y < 4 or Y > 41: p[X, Y] = (26, 16, 24, 255)
        elif Y < 18: p[X, Y] = (26, 16, 24, 255) if X % 20 < 3 else (232, 176, 60, 255) if X % 20 < 14 else (176, 120, 36, 255)
        elif Y < 21: p[X, Y] = (26, 16, 24, 255)
        elif (X + Y * 2) % 32 < 3: p[X, Y] = (40, 34, 44, 255)
y += alta + 4; P.append((im, 0, y)); q = S['cosa29/scalan']; im = im.resize((round(q[3] * 1.25) * 2, round(q[4] * 1.25) * 2), Image.LANCZOS); P[-1] = (im, 0, y); F['cosa29/scalan'] = [n, 0, y // 2, im.width // 2, im.height // 2, 0, 0, 5]
G = Image.new('RGBA', (max(a.width + b for a, b, _ in P), y + im.height + im.height % 2)); [G.paste(a, (b, c)) for a, b, c in P]; G = G.crop((0, 0, G.width + G.width % 2, G.height)); G.save(A + 'superhd/c_cose34.webp', quality=92, method=6); G.resize((G.width // 2, G.height // 2), Image.LANCZOS).save(A + 'cartone/cose34.webp', quality=92, method=6)
json.dump(C, open(A + 'cartone/cartone.json', 'w'), separators=(',', ':')); print('fatto', n, G.size)
