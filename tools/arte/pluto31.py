"""Il ritratto di Pluto è il diavolo viola col cilindro, come il suo boss (0.1.31): 16 e 8 bit nascono dal boss stesso, il 2.5D dal disegno dipinto. python3 tools/arte/pluto31.py DIPINTO.webp"""
import numpy as np, json, sys
from PIL import Image
def epx(a):
    o = np.repeat(np.repeat(a, 2, 0), 2, 1); P = np.pad(a, ((1, 1), (1, 1), (0, 0)), mode='edge'); e = lambda x, y: (x == y).all(-1)
    A, B, C, D = P[:-2, 1:-1], P[1:-1, 2:], P[1:-1, :-2], P[2:, 1:-1]
    for m, r, c, v in ((e(C, A) & ~e(C, D) & ~e(A, B), 0, 0, A), (e(A, B) & ~e(A, C) & ~e(B, D), 0, 1, B), (e(D, C) & ~e(D, B) & ~e(C, A), 1, 0, C), (e(B, D) & ~e(B, A) & ~e(D, C), 1, 1, D)): o[r::2, c::2][m] = v[m]
    return o
def riduci(a, N):   # il colore che vince in ogni casella: niente sfumature
    H = a.shape[0]; o = np.zeros((N, N, 4), 'uint8')
    for y in range(N):
        for x in range(N): c = a[y * H // N:max(y * H // N + 1, (y + 1) * H // N), x * H // N:max(x * H // N + 1, (x + 1) * H // N)].reshape(-1, 4); u, n = np.unique(c, axis=0, return_counts=True); o[y, x] = u[n.argmax()]
    return o
def fai(f, x, y, s, N):
    a = np.asarray(Image.open(f).convert('RGBA')).copy(); a[a[..., 3] < 128] = 0; c = a[y:y + s, x:x + s]; c[:max(0, s // 2 + 2), :s // 12] = 0; return Image.fromarray(riduci(epx(epx(epx(c))), N))
h, o = fai('assets/hd/boss/pluto1.png', 23, 0, 46, 64), fai('assets/hd/boss/pluto1.png', 23, 0, 46, 32)
h.save('assets/hd/ritratti/pluto0.png'); o.save('assets/ritratti/pluto0.png')
S = json.load(open('assets/super/super.json')); f, X, Y, w, hh = S['ritratti/pluto0'][:5]; F = f'assets/super/s{f}.webp'; im = Image.open(F).convert('RGBA'); im.paste(Image.open(sys.argv[1]).convert('RGBA').crop((40, 0, 472, 432)).resize((w, hh), Image.LANCZOS), (X, Y)); im.save(F, quality=90, method=6, alpha_quality=95)
O = Image.new('RGB', (1000, 330), (40, 40, 110)); [O.paste(t.resize((320, 320), 0), (5 + k * 325, 5), t.resize((320, 320), 0)) for k, t in enumerate((h, o, im.crop((X, Y, X + w, Y + hh))))]; O.save('/tmp/pluto31.png')
