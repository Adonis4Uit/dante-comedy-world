# Due Beatrici si toccavano e il taglio le aveva prese insieme: qui si separano (taglio di minima differenza) e si tolgono i trattini rimasti dai vicini. Lavora su c0 (eroi). uso: python3 tools/arte/cartone/ripara0.py CARTELLA
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
A = sys.argv[1]; J = json.load(open(A + '/c0.json')); im = Image.open(A + '/c0.webp').convert('RGBA'); N = json.load(open('tools/arte/cartone/nomi30.json')); M = {}
for t in N.values(): M.update(t.get('misure', {}))
for k in ('dante/balla1', 'virgilio/guarda', 'virgilio/miragiu'):
    if k not in J: print('altrove', k); continue
    x, y, w, h = J[k][:4]; a = np.asarray(im.crop((x, y, x + w, y + h))).copy(); l, n = nd.label(nd.binary_dilation(a[..., 3] > 60, iterations=2)); ar = nd.sum(a[..., 3] > 60, l, range(1, n + 1)); g = int(np.argmax(ar)) + 1; ob = nd.find_objects(l)[g - 1]
    for i in range(1, n + 1):
        o = nd.find_objects(l)[i - 1]
        if i != g and (o[1].stop < ob[1].start - 6 or o[1].start > ob[1].stop + 6): a[l == i] = 0; print('via un trattino da', k)
    im.paste(Image.fromarray(a), (x, y))
x, y, w, h = J['bea/colpito'][:4]; z = J['bea/colpito'][6]; a = np.asarray(im.crop((x, y, x + w, y + h))).astype(float); al = a[..., 3]
# taglio dall'alto in basso dove c'è meno disegno, nel terzo di mezzo
c0, c1 = int(w * .36), int(w * .62); e = al[:, c0:c1] * (1 + (a[:, c0:c1, :3].mean(-1) > 90)); C = e.copy()
for r in range(1, h): p = np.pad(C[r - 1], 3, constant_values=1e9); C[r] += np.min([p[i:i + C.shape[1]] for i in range(7)], 0)
q = np.zeros(h, int); q[-1] = C[-1].argmin()
for r in range(h - 2, -1, -1): s = max(0, q[r + 1] - 3); q[r] = s + C[r, s:q[r + 1] + 4].argmin()
q += c0; X = np.arange(w)[None]; L = a.copy(); L[..., 3] *= X < q[:, None]; R = a.copy(); R[..., 3] *= X >= q[:, None]; posti = []
for k, P in (('bea/colpito', L), ('bea/lancia', R)):
    l, n = nd.label(nd.binary_dilation(P[..., 3] > 60, iterations=2)); ar = nd.sum(P[..., 3] > 60, l, range(1, n + 1)); g = int(np.argmax(ar)) + 1; tieni = [i for i in range(1, n + 1) if i == g or ar[i - 1] > 300]; P[~np.isin(l, tieni)] = 0
    ys, xs = np.where(P[..., 3] > 20); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; p = Image.fromarray(np.clip(P[y0:y1, x0:x1], 0, 255).astype('uint8')); m = l == g; yy = np.where(m.any(1))[0]; t = int(yy[0] + (yy[-1] - yy[0]) * .45); ax = np.where(m[t:])[1].mean() - x0; W, H, an = M[k]; posti.append((k, p, round(ax - (an + .5) * z), round(yy[-1] - y0 - 1 - H * z)))
S = Image.new('RGBA', (im.width, im.height + 2 + max(p.height for _, p, *_ in posti))); S.paste(im, (0, 0)); X = 0
for k, p, ml, mt in posti: S.paste(p, (X, im.height + 2)); J[k] = [X, im.height + 2, p.width, p.height, ml, mt, z]; print(k, p.size, ml, mt); X += p.width + 4
S.save(A + '/c0.webp', quality=88, method=6, alpha_quality=94); json.dump(J, open(A + '/c0.json', 'w'), separators=(',', ':')); print(S.size)
V = Image.new('RGB', (900, 420), (150, 200, 185)); X = 10
for k, p, *_ in posti: V.paste(p, (X, 10), p); X += p.width + 40
V.save('/tmp/v30/rip.png')
