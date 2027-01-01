"""Le letterone di PROLOGO / GRAN FINALE (e PROLOGUE / GRAND FINALE): ritaglia ogni lettera dal foglio a fondo verde e le mette in assets/pelle/let27_it.webp e let27_en.webp, con la tabella per src/filmati.js.
python3 tools/arte/lettere27.py FOGLIO_IT FOGLIO_EN"""
import sys, json, numpy as np; from PIL import Image; from scipy import ndimage as nd
K = 1480 / 1200
RIGHE = {'it': (370, [('PROLOGO', [88, 240, 387, 533, 652, 797, 948, 1128], 145, 6), ('GRANFINALE', [18, 158, 274, 399, 535, 688, 738, 857, 980, 1070, 1184], 0, -1)]),
         'en': (365, [('PROLOGUE', [80, 208, 330, 481, 593, 732, 867, 1007, 1134], 150, 2), ('GRANDFINALE', [18, 139, 236, 352, 461, 580, 720, 776, 879, 1001, 1084, 1184], 0, -1)])}
T = {}
for lg, f in zip(('it', 'en'), sys.argv[1:]):
    A = np.asarray(Image.open(f).convert('RGB')).astype(float); d = np.sqrt((A[..., 0] - 2) ** 2 + (A[..., 1] - 252) ** 2 + (A[..., 2] - 18) ** 2); a = np.clip((d - 26) / 54, 0, 1)
    m = nd.maximum_filter(a, 3) < 1; rgb = A.copy(); orlo = (a < 1) | nd.binary_dilation(a < .5, iterations=1); rgb[..., 1] = np.where(orlo, np.minimum(rgb[..., 1], rgb[..., 0] * .75 + rgb[..., 2] * .25 + 4), rgb[..., 1]); lum = A.max(2) * (a > .5)
    sp, righe = RIGHE[lg]; H = A.shape[0]; ys = [(0, int(sp * K)), (int(sp * K), H)]; pezzi = []
    for (s, tagli, su, chi), (y0, y1) in zip(righe, ys):
        h = y1 - y0; L = lum[y0:y1]; seam = [np.full(h, int(tagli[0] * K))]
        for t in tagli[1:-1]:
            c = int(t * K); r = 24; C = L[:, c - r:c + r + 1] + np.abs(np.arange(-r, r + 1)) * .6; D = C.copy(); P = np.zeros(C.shape, int)
            for y in range(1, h):
                q = np.stack([np.concatenate([[9e9], D[y - 1, :-1]]), D[y - 1], np.concatenate([D[y - 1, 1:], [9e9]])]); P[y] = q.argmin(0) - 1; D[y] += q.min(0)
            x = D[-1].argmin(); S = [x]
            for y in range(h - 1, 0, -1): x += P[y][x]; S.append(x)
            seam.append(np.array(S[::-1]) + c - r)
        seam.append(np.full(h, int(tagli[-1] * K))); X = np.arange(A.shape[1])[None]; v9 = (A[y0:y1, :, 1] - A[y0:y1, :, 0] > 34) & (a[y0:y1] > .8); l9, n9 = nd.label(nd.binary_opening(v9, iterations=2)); z9 = nd.sum(v9, l9, range(1, n9 + 1)); foglia = nd.binary_dilation(np.isin(l9, [k + 1 for k in range(n9) if z9[k] > 60]), iterations=9) if 'F' in s else None; kf = s.find('F'); cf = (tagli[kf] + tagli[kf + 1]) / 2 * K if kf >= 0 else 0; foglia = foglia & (abs(X - cf) < 105) & (np.arange(h)[:, None] < 230 * K - (y0 % 7)) & (np.arange(h)[:, None] < np.where(foglia.any(1))[0].min() + 130) if kf >= 0 else None
        for i, ch in enumerate(s):
            M = (X >= seam[i][:, None]) & (X < seam[i + 1][:, None])
            if su: q = int(su * K); M[:q] = i == chi; M[:q] &= (X < A.shape[1])
            if foglia is not None: M = (M | foglia) if i == kf else (M & ~foglia)
            al = a[y0:y1] * M; lb, n = nd.label(al > .3); z = nd.sum(al > .3, lb, range(1, n + 1)); al = al * (nd.binary_dilation(np.isin(lb, [k + 1 for k in range(n) if z[k] > 90]), iterations=2))
            yy, xx = np.where(al > .05); b = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1; bordo = np.clip(nd.gaussian_filter(nd.binary_dilation(al > .5, iterations=3).astype(float), 1.1) * 1.6 - .3, 0, 1); al2 = np.maximum(al, bordo); col = rgb[y0:y1] * (al / np.maximum(al2, .001))[..., None] + np.array([52, 12, 10.]) * (1 - al / np.maximum(al2, .001))[..., None]; yy, xx = np.where(al2 > .05); b = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1; im = np.dstack([col, al2 * 255]).clip(0, 255).astype('uint8')[b[1]:b[3], b[0]:b[2]]; pezzi.append((s, ch, Image.fromarray(im, 'RGBA'), b))
    x = y = hr = 0; W = 1500; pos = []
    for s, ch, im, b in pezzi:
        if x + im.width > W: x = 0; y += hr + 2; hr = 0
        pos.append((x, y)); x += im.width + 2; hr = max(hr, im.height)
    F = Image.new('RGBA', (W, y + hr)); T[lg] = {}
    for (s, ch, im, b), p in zip(pezzi, pos): F.paste(im, p); T[lg].setdefault(s, []).append([p[0], p[1], im.width, im.height, int(b[0]), int(b[1])])
    F.save(f'assets/pelle/let27_{lg}.webp', quality=86, method=6, alpha_quality=90); print(lg, F.size)
    z = Image.new('RGBA', F.size, (60, 30, 90, 255)); z.alpha_composite(F); z.convert('RGB').save(f'/tmp/let_{lg}.jpg', quality=88)
json.dump(T, open('/tmp/let27.json', 'w'), separators=(',', ':')); print(len(json.dumps(T)))
