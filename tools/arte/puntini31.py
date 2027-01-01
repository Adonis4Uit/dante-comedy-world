"""Toglie i puntini neri fuori posto dai disegni a 8 bit (0.1.31): una o due macchioline nere in mezzo a un colore, che non toccano il contorno e non stanno in faccia, prendono il colore che hanno attorno. python3 tools/arte/puntini31.py [prova]"""
import glob, sys
import numpy as np
from PIL import Image
from scipy import ndimage as N
def pulisci(a, da):
    op = a[..., 3] > 127; du = op & (a[..., :3].astype(int).sum(-1) < 60); l, n = N.label(du, structure=np.ones((3, 3))); h, w = op.shape; fatti = 0
    for i, s in enumerate(N.find_objects(l), 1):
        m = l == i; k = m.sum()
        if k > 2 or s[0].start < h * da: continue
        giro = N.binary_dilation(m, structure=np.ones((3, 3))) & ~m
        if s[0].start == 0 or s[1].start == 0 or s[0].stop == h or s[1].stop == w or not op[giro].all(): continue
        C, q = np.unique(a[giro][:, :4], axis=0, return_counts=True)
        if q.max() < giro.sum() * .6: continue
        r, g, b = [int(v) for v in C[q.argmax()][:3]]
        if r > 225 and g > 190 and b < 130: continue   # la coda bionda ha le sue tabelle (src/coda.js): non si tocca
        a[m] = C[q.argmax()]; fatti += k
    return fatti
if __name__ == '__main__':
    F = [f for c in ('dante', 'bea', 'virgilio', 'vprima', 'gemma') for f in sorted(glob.glob(f'assets/{c}/*.png'))]; t = 0; V = []
    for f in F:
        a = np.asarray(Image.open(f).convert('RGBA')).copy(); b = a.copy(); da = .44 if not f.split('/')[-1].startswith(('svenuto', 'nuota', 'striscia', 'abbassa')) else 1.1; n = pulisci(a, da); t += n
        if n and sys.argv[1:] != ['prova']: Image.fromarray(a).save(f, optimize=True)
        if n: V.append((f, n, b, a))
    print(len(V), 'disegni su', len(F), 'puntini', t)
    if sys.argv[1:] == ['prova']:
        V.sort(key=lambda q: -q[1]); V = V[:18]; o = Image.new('RGB', (9 * 170, 4 * 245), (74, 96, 132))
        for i, (f, n, b, a) in enumerate(V):
            for r, x in enumerate((b, a)): q = Image.fromarray(x); z = min(6, 230 // q.height); q = q.resize((q.width * z, q.height * z), 0); o.paste(q, (i % 9 * 170, (i // 9 * 2 + r) * 245 + 240 - q.height), q)
        o.save('/tmp/v31/punti.png')
