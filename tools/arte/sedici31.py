"""I 16 bit veri (0.1.31). Un 16 bit non ha più punti di un 8 bit: ha più colori. Qui si calcola, per ogni disegno a 8 bit, quanta luce prende ogni pixel (da -2 a +2), guardando il disegno 2.5D con lo stesso nome.
Nel gioco (src/sedici31.js) il colore di ogni pixel è quello dell'8 bit, portato in luce o in ombra lungo la sua scala: così valgono anche vestiti, colori dell'eroe e pacchetti, e non si passa mai da un filtro.
python3 tools/arte/sedici31.py  -> assets/luci16.png (un foglio a toni di grigio) e assets/luci16.json"""
import json, os, sys, glob
import numpy as np
from PIL import Image
from scipy import ndimage as N
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); os.chdir(R)
J = json.load(open('assets/super/super.json')); FOGLI = {}
def foglio(i):
    if i not in FOGLI: FOGLI[i] = np.asarray(Image.open(f'assets/super/s{i}.webp').convert('RGBA')).astype(np.float32)
    return FOGLI[i]
lum = lambda a: a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11
def scuro(a): return (a[..., 3] > 127) & (a[..., :3].astype(int).sum(-1) < 110)
def dal_grande(k, w, h, p=1):   # luce media del 2.5D dentro a ogni pixel (p punti per punto)
    if k not in J: return None
    e = J[k]; s, x, y, W, H, ml, mt = e[:7]; z = (e[7] if len(e) > 7 and isinstance(e[7], (int, float)) else 4) or 4
    if z != 4: return None
    im = foglio(s)[y:y + H, x:x + W]; T = np.zeros((h * 4 + 64, w * 4 + 64, 4), np.float32); oy, ox = 32 - mt, 32 - ml
    if oy < 0 or ox < 0: im = im[max(0, -oy):, max(0, -ox):]; oy, ox = max(0, oy), max(0, ox)
    hh, ww = min(im.shape[0], T.shape[0] - oy), min(im.shape[1], T.shape[1] - ox); T[oy:oy + hh, ox:ox + ww] = im[:hh, :ww]; T = T[32:32 + h * 4, 32:32 + w * 4]
    q = 4 // p; L = lum(T); M = ((T[..., 3] > 150) & (L > 34)).astype(np.float32); B = lambda a: a.reshape(h * p, q, w * p, q).sum((1, 3)); n = B(M); return np.where(n >= q * q * .3, B(L * M) / np.maximum(n, 1), np.nan)
def luce_finta(op, du):   # senza il 2.5D: luce dall'alto a sinistra, misurata sui contorni
    h, w = op.shape; D = du | ~op; P = np.pad(D, 3, constant_values=True); g = lambda dy, dx: P[3 + dy:3 + dy + h, 3 + dx:3 + dx + w]
    su = g(-1, 0) | g(0, -1); gi = g(1, 0) | g(0, 1); gi2 = g(2, 0) | g(0, 2) | g(1, 1); return np.where(su & ~gi, 1., 0) - np.where(gi & ~su, 1., 0) - np.where(gi2 & ~gi & ~su, .4, 0)
def livelli(a, k, p=1, forza=1., tetto=15):
    h, w = a.shape[:2]; op = a[..., 3] > 127; du = scuro(a); col = (a[..., 0].astype(int) << 16) | (a[..., 1].astype(int) << 8) | a[..., 2]; G = dal_grande(k, w // p, h // p, p); F = luce_finta(op, du); V = np.zeros((h, w), np.float32); morbidi = np.zeros((h, w), bool)
    for c in np.unique(col[op & ~du]):
        m = op & ~du & (col == c); n = m.sum()
        if G is not None and n >= 4:
            g = G[m]; ok = ~np.isnan(g)
            if ok.sum() >= max(3, n * .4):
                # pelle, capelli biondi e ritratti (scelta di Adonis): niente macchie. La luce si sfuma prima dentro al suo colore, e ci sono solo tre toni.
                tenue = pelle(c) or biondo(c) or k.startswith(('ritratti/', 'nemici/centauro'))
                if tenue:
                    Gm = np.where(m & ~np.isnan(G), G, 0); W = (m & ~np.isnan(G)).astype(np.float32); s = (1.1 if pelle(c) else 1.6) * p / 2 + .3; g = (N.gaussian_filter(Gm, s) / np.maximum(N.gaussian_filter(W, s), 1e-3))[m]; ok = np.ones_like(g, bool)
                md = np.median(g[ok]); sd = max(9. if tenue else 7., np.std(g[ok])); v = np.where(ok, (g - md) / sd, 0); V[m] = np.clip(v * .8, -1.2, 1.2) + F[m] * (.18 if pelle(c) else .1) if tenue else v * .95 * forza + F[m] * .35; morbidi |= m & tenue; continue
        V[m] = F[m] * (1.1 if n >= 6 else 0)
    V = np.clip(np.round(V), -2, 2).astype(int)
    for _ in range(2):   # niente pixel orfani: un punto solo di un tono diverso prende quello dei vicini
        for c in np.unique(col[op & ~du]):
            m = op & ~du & (col == c)
            if m.sum() < 5: continue
            X = np.pad(np.where(m, V, 99), 1, constant_values=99); vic = np.stack([X[:-2, 1:-1], X[2:, 1:-1], X[1:-1, :-2], X[1:-1, 2:]]); ug = (vic == V).sum(0); es = (vic != 99); so = np.where(es, vic, 0).sum(0) / np.maximum(1, es.sum(0)); orf = m & (ug == 0) & (es.sum(0) >= 2); V[orf] = np.round(so[orf]).astype(int)
    # dove la luce è tenue le chiazze piccole spariscono: una zona di un tono ha almeno sei pixel (il doppio sul disegno grande)
    for c in np.unique(col[morbidi]):
        m = morbidi & (col == c)
        for v in (-1, 1):
            l, n = N.label(m & (V == v), structure=np.ones((3, 3)))
            if n: S = N.sum(l > 0, l, range(1, n + 1)); V[np.isin(l, [i + 1 for i, q in enumerate(S) if q < (5 if p == 1 else 14)])] = 0
    if k.startswith('ritratti/'): # il fondo del ritratto resta piatto
        f = op & (col == col[1, 1]) & ~du; V[f] = 0
    P = np.pad(op, 1); tutti = P[:-2, 1:-1] & P[2:, 1:-1] & P[1:-1, :-2] & P[1:-1, 2:]; X = np.pad(np.where(op & ~du, col, -1), 1, constant_values=-1); nc = np.stack([X[:-2, 1:-1], X[2:, 1:-1], X[1:-1, :-2], X[1:-1, 2:]])
    # le righe di dentro prendono il tono più scuro del colore che hanno più vicino, ma dove una riga ne tocca un'altra (occhi, bocca, pieghe fitte) resta il nero
    val = np.full((h, w), 9, int); base = col.copy(); val[op & ~du] = V[op & ~du]
    for y, x in zip(*np.where(du & op)):
        if not tutti[y, x]: continue
        n = [c for c in nc[:, y, x] if c >= 0]
        if len(n) >= 3 and max(n.count(c) for c in n) >= 3 and n.count(max(set(n), key=n.count)) == len(n) and (int(n[0]) >> 8 & 255) < 215 and not pelle(n[0]): val[y, x] = -3; base[y, x] = n[0]
    # al massimo 15 colori: il tono meno usato si unisce a quello accanto
    while True:
        K = {}
        for y, x in zip(*np.where(op)): K[(base[y, x], val[y, x]) if val[y, x] != 9 else (0, 9)] = K.get((base[y, x], val[y, x]) if val[y, x] != 9 else (0, 9), 0) + 1
        if len(K) <= tetto: break
        q = [(n * (1.6 if v < 0 else 1), c, v) for (c, v), n in K.items() if v not in (0, 9)]
        if not q: break
        _, c, v = min(q); val[(base == c) & (val == v) & op] = 9 if v == -3 else v - 1 if v > 0 else v + 1; base[du & op & (val == 9)] = 0
    out = np.where(op, np.where(val == 9, 6, np.where(val == -3, 7, val + 3)), 0); return out.astype(np.uint8)   # 0 vuoto, 1…5 dall'ombra alla luce (3 = com'è), 6 contorno, 7 riga scura del colore vicino
def biondo(c): c = int(c); r, g, b = c >> 16, c >> 8 & 255, c & 255; return r > 225 and g > 190 and b < 130
def pelle(c): c = int(c); r, g, b = c >> 16, c >> 8 & 255, c & 255; return r > 200 and 120 < g < 215 and 90 < b < 190
def scala(c, l):   # la stessa scala di src/sedici31.js
    r, g, b = [float(v) for v in c]
    gr = max(r, g, b) - min(r, g, b) < 34   # un grigio resta grigio
    if l > 0: k = (.26, .52)[l - 1]; r += (255 - r) * k; g += (252 - g) * k * (1 if gr else .92); b += (255 - b) * k if gr else (224 - b) * k * .62 if b < 224 else 0
    elif l < 0:
        k = (.8, .6)[-l - 1]; r, g, b = r * k * (1 - .02 * -l), g * k * (1 - .035 * -l), min(255, b * k + 13 * -l)
    return [int(min(255, v)) & 0xf8 | int(min(255, v)) >> 5 for v in (r, g, b)]
def colora(a, L):
    o = a.copy(); h, w = L.shape
    for y in range(h):
        for x in range(w):
            v = L[y, x]
            if not v: o[y, x] = 0; continue
            if v <= 5: o[y, x, :3] = scala(a[y, x, :3], int(v) - 3); continue
            if v == 6: o[y, x, :3] = (16, 8, 20); continue
            n = [a[j, i, :3] for j, i in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)) if 0 <= j < h and 0 <= i < w and L[j, i] and L[j, i] < 6]
            o[y, x, :3] = [int(t) & 0xf8 for t in (n[0].astype(float) * (.42, .36, .44) + (0, 0, 10))] if n else (16, 8, 20)
    return o
def tutto():   # il foglio delle luci ha la stessa pianta di quello a 8 bit: lo monta tools/build.py
    from concurrent.futures import ProcessPoolExecutor
    F = [f for f in glob.glob('assets/**/*.png', recursive=True) if not os.path.basename(f).startswith('_') and '/pelle/' not in f and '/hd/' not in f and '/luci16/' not in f]; os.makedirs('assets/luci16', exist_ok=True)
    with ProcessPoolExecutor(2) as P: R = list(P.map(uno, F, chunksize=24))
    print(len(R), 'disegni, colori al massimo', max(r[1] for r in R), 'in media %.1f' % (sum(r[1] for r in R) / len(R)), 'sopra i 15:', [r[0] for r in R if r[1] > 15][:12])
def uno(f):
    k = f[7:-4]; n = k.split('/')[-1] if k.split('/')[0] in ('ui', 'fx', 'tiles') else k; a = np.asarray(Image.open(f).convert('RGBA')).copy(); grande = k.startswith(('sfondi/', 'titolo/', 'copertine/'))
    if k.startswith('sfondi/') or n == 'font': L = np.where(a[..., 3] > 127, 3, 0).astype(np.uint8)
    else: L = livelli(a, k if k in J else n, tetto=40 if k.startswith('titolo/') else 15)
    p = 'assets/luci16/' + k.replace('/', '__') + '.png'; Image.fromarray(L * 30, 'L').save(p, optimize=True); return k, len({(int(x[0]) << 16 | int(x[1]) << 8 | int(x[2]), int(v)) for x, v in zip(a.reshape(-1, 4), L.reshape(-1)) if v and v < 6}) + 2
def due(f):   # lo stesso sul disegno grande (assets/hd), due pixel per punto
    k = f[len('assets/hd/'):-4]; n = k.split('/')[-1] if k.split('/')[0] in ('ui', 'fx', 'tiles') else k
    if k.startswith('sfondi/') or n == 'font': return
    a = np.asarray(Image.open(f).convert('RGBA')).copy(); L = livelli(a, k if k in J else n, p=2, tetto=48 if k.startswith('titolo/') else 22); Image.fromarray(L * 30, 'L').save('assets/luci16/2x/' + k.replace('/', '__') + '.png', optimize=True)
def grandi():
    from concurrent.futures import ProcessPoolExecutor
    os.makedirs('assets/luci16/2x', exist_ok=True)
    with ProcessPoolExecutor(2) as P: print(len(list(P.map(due, glob.glob('assets/hd/**/*.png', recursive=True), chunksize=16))), 'disegni grandi')
if __name__ == '__main__': tutto() if sys.argv[1:] != ['2x'] else None; grandi()
