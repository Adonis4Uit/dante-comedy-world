# I corpi senza testa del personaggio su misura (0.1.24).
# python3 tools/arte/corpi24.py CARTELLA_FOGLI CARTELLA_USCITA   (fogli: dante0.webp ... virgilio3.webp, pose.json accanto)
# Ogni foglio è un nostro foglio di pose rifatto dal generatore con i colori-chiave: pelle blu, veste verde, scarpe fucsia, palla azzurra al posto della testa.
# Per ogni posa esce: il corpo a 4 punti per punto (grigio + zone), dove sta la testa (centro e raggio della palla) e cosa le passa davanti (mani).
import sys, json, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
A, U = sys.argv[1], sys.argv[2]; os.makedirs(U, exist_ok=True); R = os.path.join(os.path.dirname(__file__), '../../')
POSE = json.load(open(A + '/pose.json')); S = json.load(open(R + 'assets/super/super.json')); FOGLI = {}
def sup(k):
    s = S[k]; im = FOGLI.setdefault(s[0], Image.open(f'{R}assets/super/s{s[0]}.webp').convert('RGBA')); return im.crop((s[1], s[2], s[1] + s[3], s[2] + s[4]))
def hsv(a):
    r, v, b = [a[..., i].astype(np.float32) / 255 for i in range(3)]; M = np.max([r, v, b], 0); m = np.min([r, v, b], 0); d = M - m; dd = np.where(d == 0, 1, d)
    h = np.where(M == r, ((v - b) / dd) % 6, np.where(M == v, (b - r) / dd + 2, (r - v) / dd + 4)) * 60; return np.where(d == 0, 0, h), np.where(M == 0, 0, d / np.maximum(M, 1e-6)), M
def zone(a):
    """0 niente/naturale, 1 pelle, 2 veste, 3 scarpe, 4 palla"""
    H, s, v = hsv(a); z = np.zeros(H.shape, 'uint8'); c = s * v > .1
    z[c & (H >= 82) & (H < 172) & (s > .3)] = 2; z[c & (H >= 203) & (H < 262) & (s > .38)] = 1; z[c & (H >= 283) & (H < 345) & (s > .42)] = 3; z[c & (H >= 172) & (H < 203) & (s > .45)] = 4; return z
def cerchio(p):
    x, y = p[:, 0].astype(float), p[:, 1].astype(float); M = np.c_[2 * x, 2 * y, np.ones(len(x))]; c = np.linalg.lstsq(M, x * x + y * y, rcond=None)[0]; return c[0], c[1], np.sqrt(max(1, c[2] + c[0] ** 2 + c[1] ** 2))
def palla(z, al):
    """Il cerchio della palla: bordo delle parti azzurre che danno sul vuoto (o sul contorno), con scarto dei punti sbagliati."""
    m = z == 4; l, n = nd.label(nd.binary_opening(m, iterations=2));
    if not n: return None
    g = np.argmax(nd.sum(m, l, range(1, n + 1))) + 1; m = nd.binary_fill_holes(l == g); vuoto = nd.binary_dilation(al < 90, iterations=5); b = m & ~nd.binary_erosion(m) ; q = np.argwhere(b & vuoto)[:, ::-1]
    if len(q) < 30: q = np.argwhere(b)[:, ::-1]
    rng = np.random.default_rng(3); best = (0, None)
    for _ in range(260):
        c = cerchio(q[rng.choice(len(q), 3, False)]);
        if not 20 < c[2] < 95: continue
        e = np.abs(np.hypot(q[:, 0] - c[0], q[:, 1] - c[1]) - c[2]) < 1.3; k = e.sum()
        if k > best[0]: best = (k, e)
    return cerchio(q[best[1]])
def premul(a, sz):
    a = a.astype(np.float32); a[..., :3] *= a[..., 3:] / 255; t = np.stack([np.array(Image.fromarray(a[..., i]).resize(sz, Image.LANCZOS)) for i in range(4)], -1); x = np.maximum(t[..., 3:], 1); t[..., :3] = np.where(t[..., 3:] > 1, t[..., :3] * 255 / x, 0); return t.clip(0, 255)
FUORI, DATI = {}, {}
# Le zone diventano grigi: 127 è la luce media di quel materiale, sotto è ombra, sopra è riflesso. Il colore vero lo mette il gioco.
MED = {}
for e in ('dante', 'bea', 'virgilio'):
    L_ = {1: [], 2: [], 3: []}
    for f in POSE:
        if f.rstrip('0123456789') == e and f != 'virgilio5' and os.path.exists(f'{A}/{f}.webp'):
            q = np.array(Image.open(f'{A}/{f}.webp').convert('RGBA'))[::2, ::2]; q[q[..., 3] < 200] = 0; z = zone(q); l = (q[..., :3].max(-1).astype(int) + q[..., :3].min(-1)) / 2
            for k in L_: L_[k].append(l[z == k])
    MED[e] = {k: float(np.percentile(np.concatenate(v), 56)) for k, v in L_.items()}
print(MED)
def grigi(a, z, med):
    l = (a[..., :3].max(-1).astype(np.float32) + a[..., :3].min(-1)) / 2
    for k, m in med.items(): q = z == k; v = (l[q] / m * 127).clip(0, 255); a[q, 0] = a[q, 1] = a[q, 2] = v.astype('uint8')
    return a
for f, L in POSE.items():
    if not os.path.exists(f'{A}/{f}.webp'): continue
    im = Image.open(f'{A}/{f}.webp').convert('RGBA'); F = np.array(im); K = im.width / 2048; al = F[..., 3]; lab, n = nd.label(nd.binary_dilation(al > 60, iterations=2)); cm = nd.center_of_mass(al > 60, lab, range(1, n + 1)); eroe = f.rstrip('0123456789')
    peso = nd.sum(al > 60, lab, range(1, n + 1)); casa = [(int(min(2, y / im.height * 3)) * 4 + int(min(3, x / im.width * 4))) for y, x in cm]
    for i, (nome, X, Y, zz) in enumerate(L):
        ids = [j + 1 for j in range(n) if casa[j] == i and peso[j] > 25]; m = np.isin(lab, ids); k = eroe + '/' + nome
        if not ids: print('manca', k); continue
        ys, xs = np.nonzero(m & (al > 20)); B = [xs.min() - 6, ys.min() - 6, xs.max() + 7, ys.max() + 7]; x0, y0, x1, y1 = max(0, B[0]), max(0, B[1]), min(im.width, B[2]), min(im.height, B[3])
        a = F[y0:y1, x0:x1].copy(); a[~m[y0:y1, x0:x1]] = 0; z = zone(a); c = palla(z, a[..., 3])
        if c is None: print('senza palla', k); continue
        # dove va sullo sprite di partenza: scala nota, piccolo aggiustamento confrontando le sagome (senza la testa)
        o = sup(k); p4 = K * zz; ox, oy = X * K, Y * K; T = (np.array(o)[..., 3] > 110).astype(np.float32); W, Q = o.size; yy, xx = np.mgrid[0:Q, 0:W]; g = (a[..., 3] > 110) & (z != 4); G = nd.gaussian_filter(g.astype(np.float32), .7); best = (-1,)
        cx0, cy0, r0 = (c[0] + x0 - ox) / p4, (c[1] + y0 - oy) / p4, c[2] / p4; fuori = np.hypot(xx - cx0, yy - cy0) > r0 * 1.12
        for sc in (.94, .97, 1, 1.03, 1.06):
            for dx in range(-10, 11, 2):
                for dy in range(-10, 11, 2):
                    v = nd.map_coordinates(G, [(yy - dy) * p4 * sc + oy + (Q * p4 * (1 - sc)) - y0, (xx - dx) * p4 * sc + ox + (W * p4 * (1 - sc) / 2) - x0], order=1, cval=0) if (dx, dy, sc) != () else 0; i_ = np.minimum(v, T)[fuori].sum(); u = np.maximum(v, T)[fuori].sum(); s_ = i_ / max(u, 1) - .0008 * (abs(dx) + abs(dy)) - .15 * abs(sc - 1)
                    if s_ > best[0]: best = (s_, sc, dx, dy)
            if sc == 1 and best[0] > .93: break
        s_, sc, dx, dy = best; e = 1 / (p4 * sc) # punti del foglio -> quarti di punto
        qx, qy = lambda x: (x + x0 - ox - W * p4 * (1 - sc) / 2) * e + dx, lambda y: (y + y0 - oy - Q * p4 * (1 - sc)) * e + dy
        cx, cy, r = qx(c[0]), qy(c[1]), c[2] * e; YY, XX = np.mgrid[0:a.shape[0], 0:a.shape[1]]; D = np.hypot(XX - c[0], YY - c[1]); H, sa, va = hsv(a)
        # via la palla e il suo contorno; quello che le passa davanti resta
        col = (z > 0) & (z != 4) | ((z == 0) & (va > .34) & (a[..., 3] > 60) & ~((H > 165) & (H < 215))); vic = nd.distance_transform_edt(~nd.binary_opening(col & (D < c[2] * 1.2), iterations=1)); via = (D < c[2] + 4) & (z == 4) | (D < c[2] - 3) & (z == 0) & (vic > 3.2) | (np.abs(D - c[2]) < 4) & ~col & (vic > 2.6) | (D < c[2] - 1.5) & (H > 165) & (H < 212) & (sa > .25)
        alone = nd.binary_dilation(via, iterations=2) & (z == 4); a[via | alone] = 0; z[via | alone] = 0
        if k.startswith('dante/gallina'): a[(sa > .5) & ((H < 14) | (H > 345)) & (D < c[2] * 1.9)] = 0
        if k == 'dante/occhi': a[(D > c[2] * .5) & (YY < c[1] + c[2] * .45) & (XX > c[0]) & (z == 0)] = 0
        if k == 'dante/impreca': a[(D > c[2] * 1.5) & (XX > c[0]) & (z == 0) & (sa < .6)] = 0
        # quello che sta davanti alla testa (mani, manici): parte da dentro il cerchio e si allarga lungo lo stesso pezzo
        H, sa, va = hsv(a); pieno = (a[..., 3] > 90) & ((z == 1) | (z == 0) & (va > .3)); l2, n2 = nd.label(pieno); dav = np.zeros(pieno.shape, bool)
        for g2 in range(1, n2 + 1):
            q = l2 == g2; ins = q & (D < c[2] * .93)
            if ins.sum() > 22 and D[q].min() < c[2] * .86: dav |= q
        dav = nd.binary_dilation(dav, iterations=4) & (a[..., 3] > 30) & ((z == 1) | (z == 0)); 
        if k in ('bea/gira',): dav[:] = False
        if k in ('bea/basso', 'virgilio/scudo'): # giallo-chiave: il basso torna azzurro, lo scudo celeste
            q = (z == 0) & (H > 40) & (H < 66) & (sa > .5) & (a[..., 3] > 30) & ((XX < c[0] + c[2] * 1.2) if k == 'bea/basso' else (XX > c[0] + c[2])); lu = a[q][:, :3].max(1).astype(float) / 255; co = np.array([44, 128, 236] if k == 'bea/basso' else [130, 196, 226]); a[q, :3] = np.clip(co * lu[:, None] ** 1.1, 0, 255).astype('uint8')
        grigi(a, z, MED[eroe])
        # si riduce: colore e una mappa per ogni zona
        ux0, uy0 = int(np.floor(qx(0))) - 1, int(np.floor(qy(0))) - 1; w4, h4 = int(np.ceil(a.shape[1] * e)) + 3, int(np.ceil(a.shape[0] * e)) + 3; PW, PH = int(round(w4 / e)), int(round(h4 / e)); fx, fy = int(round((qx(0) - ux0) / e)), int(round((qy(0) - uy0) / e)); hh, ww = min(a.shape[0], PH - fy), min(a.shape[1], PW - fx)
        def riduci(aa, zz_):
            P = np.zeros((PH, PW, 4), 'uint8'); P[fy:fy + hh, fx:fx + ww] = aa[:hh, :ww]; Z = np.zeros((PH, PW), 'uint8'); Z[fy:fy + hh, fx:fx + ww] = zz_[:hh, :ww]; t = premul(P, (w4, h4)); t[t[..., 3] < 10] = 0
            al4 = np.maximum(t[..., 3:], 1); M = np.stack([np.array(Image.fromarray(((Z == q) & (P[..., 3] > 0)).astype(np.float32) * P[..., 3]).resize((w4, h4), Image.LANCZOS)) for q in (1, 2, 3)], -1).clip(0, 255) / al4 * 255; return t.round().astype('uint8'), M.clip(0, 255).round().astype('uint8')
        FUORI[k] = riduci(a, z)
        if dav.sum() > 40: b_ = a.copy(); b_[~dav] = 0; zb = z.copy(); zb[~dav] = 0; FUORI[k + '#'] = riduci(b_, zb)
        DATI[k] = dict(x=ux0, y=uy0, w=w4, h=h4, c=[round(float(cx), 1), round(float(cy), 1), round(float(r), 1)], q=round(float(s_), 3), sc=sc, d=[dx, dy])
        print(k, DATI[k]['c'], 'davanti' if k + '#' in FUORI else '', round(float(s_), 3), sc, dx, dy)
json.dump(DATI, open(U + '/corpi.json', 'w'))
import pickle; pickle.dump(FUORI, open(U + '/corpi.pkl', 'wb')); print(len(FUORI), 'corpi')
