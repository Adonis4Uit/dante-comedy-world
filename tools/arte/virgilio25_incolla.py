"""Rimette nelle copertine le teste di Virgilio corrette dal generatore: si cerca dove sta la testa, si allinea, e si cambia SOLO la zona del naso; tutto il resto dell'immagine resta identico al punto.
python3 virgilio25_incolla.py CARTELLA_PRIMA CARTELLA_CELLE [foto.jpg]   (celle: cG_i.webp, nell'ordine di GRIGLIE)"""
import sys, os, glob, numpy as np, cv2
import virgilio25 as V
PRIMA, CELLE = sys.argv[1], sys.argv[2]; S = 440; leggi = lambda f: cv2.imread(f, cv2.IMREAD_COLOR); orig = {}
def prima(f): k = os.path.relpath(f, V.A).replace('/', '_'); return orig.setdefault(f, leggi(PRIMA + '/' + k))
def ecc(a, b, mot=cv2.MOTION_AFFINE, it=80):  # porta b sopra ad a
    g = lambda i: cv2.GaussianBlur(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY), (5, 5), 0).astype(np.float32); W = np.eye(2, 3, dtype=np.float32)
    try: _, W = cv2.findTransformECC(g(a), g(b), W, mot, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, it, 1e-5), None, 5)
    except cv2.error: return b, 0
    return cv2.warpAffine(b, W, (a.shape[1], a.shape[0]), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE), 1
SI = cv2.SIFT_create(4000, contrastThreshold=.015)
def sift(a, b, pieno=False, minimo=14):  # la trasformazione che porta i punti di b su a (misura, giro, spostamento)
    ka, da = SI.detectAndCompute(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), None); kb, db = SI.detectAndCompute(cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), None)
    if da is None or db is None: return None, 0
    M = [m for m, q in cv2.BFMatcher().knnMatch(db, da, k=2) if m.distance < .8 * q.distance]
    if len(M) < minimo: return None, len(M)
    P, Q = np.float32([kb[m.queryIdx].pt for m in M]), np.float32([ka[m.trainIdx].pt for m in M]); T, ok = (cv2.estimateAffine2D if pieno else cv2.estimateAffinePartial2D)(P, Q, ransacReprojThreshold=4, maxIters=8000, confidence=.999); return (T, int(ok.sum())) if T is not None and ok.sum() >= minimo else (None, 0 if ok is None else int(ok.sum()))
def allinea(a, b):  # b sopra ad a: prima i punti, poi il rifinito
    T, k = sift(a, b, True); c = cv2.warpAffine(b, T, (a.shape[1], a.shape[0]), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) if T is not None else b; d, ok = ecc(a, c); return d if ok else c, k
def maschera(v, n, ce9=(.6, .55)):  # dove il disegno nuovo cambia davvero: la macchia più grande vicino al centro della faccia
    d = np.abs(cv2.GaussianBlur(v, (7, 7), 0).astype(int) - cv2.GaussianBlur(n, (7, 7), 0)).max(-1).astype(np.uint8); m = (d > 34).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); k, l, st, ce = cv2.connectedComponentsWithStats(m)
    if k < 2: return m.astype(np.float32)
    H, W = m.shape; best = max(range(1, k), key=lambda i: st[i][4] * np.exp(-((ce[i][0] / W - ce9[0]) ** 2 + (ce[i][1] / H - ce9[1]) ** 2) / .05)); o = (l == best).astype(np.uint8)
    for i in range(1, k):  # e le macchie attaccate
        if i != best and st[i][4] > 250 and np.hypot(ce[i][0] - ce[best][0], ce[i][1] - ce[best][1]) < W * .16: o |= (l == i).astype(np.uint8)
    ys, xs = np.where(o); w = d[ys, xs].astype(float); cx, cy = (xs * w).sum() / w.sum(), (ys * w).sum() / w.sum(); cx, cy = (cx + ce9[0] * W) / 2, (cy + ce9[1] * H) / 2; Y, X = np.mgrid[0:H, 0:W]; o &= (np.hypot((X - cx) / 1.15, Y - cy) < W * .21).astype(np.uint8)  # mai oltre il naso e la bocca
    o = cv2.dilate(cv2.morphologyEx(o, cv2.MORPH_CLOSE, np.ones((41, 41), np.uint8)), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))); return cv2.GaussianBlur(o.astype(np.float32), (13, 13), 0)
def tinta(n, v, m):  # stesse luci del disegno di prima, misurate dove non è cambiato niente
    f = (cv2.dilate((m > .02).astype(np.uint8), np.ones((9, 9))) == 0); o = n.astype(np.float32)
    for c in range(3): a, b = v[..., c][f].astype(float), o[..., c][f]; o[..., c] = (o[..., c] - b.mean()) * np.clip(a.std() / max(b.std(), 1), .85, 1.15) + a.mean()
    return np.clip(o, 0, 255)
def cerca(f, v):  # dove sta la testa v dentro all'immagine f: dà la trasformazione da v a f (si prova anche a guardare solo la parte destra)
    im = prima(f); H, W = im.shape[:2]; x0 = int(W * .55); K = 3; T, k = sift(cv2.resize(im[:, x0:], None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC), v)
    if T is None: return None, k
    T = T / K; T[0, 2] += x0; return T, k
fatti = {}; foto = []; SALTA = ['spazio_t', 'spazio_n']  # lì il naso c'era già giusto
CENTRO = dict(miniatura_n=(.40, .62), drago_n=(.80, .60), porta_n=(.90, .52), cap_selva=(.72, .45), cap_lussuria=(.86, .48))
def incolla(f, x, y, L, v, n, m):
    im = fatti.get(f); im = prima(f).copy() if im is None else im; z = im[y:y + L, x:x + L].astype(np.float32); vv = cv2.resize(v, (L, L), interpolation=cv2.INTER_AREA); nn = cv2.resize(n, (L, L), interpolation=cv2.INTER_AREA); mm = cv2.resize(m, (L, L), interpolation=cv2.INTER_AREA)[..., None]; im[y:y + L, x:x + L] = np.clip(z * (1 - mm) + nn * mm, 0, 255).astype(np.uint8); fatti[f] = im; foto.append((os.path.basename(f), z.astype(np.uint8), im[y:y + L, x:x + L].copy()))
for gi, (g, NN) in enumerate(V.GRIGLIE.items()):
    for i, n in enumerate(NN):
        c = f'{CELLE}/c{gi + 1}_{i}.webp'
        if not os.path.exists(c) or n in SALTA: continue
        f, x, y, L = V.C[n]; v = cv2.resize(prima(f)[y:y + L, x:x + L], (S, S), interpolation=cv2.INTER_CUBIC); nu, ok = allinea(v, leggi(c)); m = maschera(v, nu, CENTRO.get(n, (.6, .55))); nu = tinta(nu, v, m); incolla(f, x, y, L, v, nu, m); r = [n, ok, round(float(m.mean()), 3)]
        base = n.rsplit('_', 1)
        if base[-1] in ('k', 't'):  # la stessa testa nelle altre misure della stessa copertina
            for alt in ('_t', '_w'):
                q = base[0] + alt
                if q == n or q not in V.C: continue
                fa = V.C[q][0]; T, k = cerca(fa, v); r.append((alt, k, None if T is None else round(float(np.hypot(T[0, 0], T[1, 0]) * S))))
                if T is None: continue
                im = fatti.get(fa); im = prima(fa).copy() if im is None else im; H, W = im.shape[:2]; K = 2; T2 = T * K; q0 = cv2.resize(prima(fa), None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC); wn = cv2.warpAffine(nu.astype(np.uint8), T2, (W * K, H * K), flags=cv2.INTER_AREA); wv = cv2.warpAffine(v, T2, (W * K, H * K), flags=cv2.INTER_AREA); wm = cv2.warpAffine(m, T2, (W * K, H * K), flags=cv2.INTER_LINEAR)
                an = (cv2.dilate((wm > .02).astype(np.uint8), np.ones((25, 25))) > 0) & (wm < .02) & (cv2.warpAffine(np.ones(v.shape[:2], np.float32), T2, (W * K, H * K)) > .99); wn = wn.astype(np.float32)
                for c9 in range(3): wn[..., c9] += (q0[..., c9][an].astype(float) - wv[..., c9][an]).mean()  # la luce di questa copertina
                w3 = wm[..., None]; o2 = np.clip(q0 * (1 - w3) + np.clip(wn, 0, 255) * w3, 0, 255).astype(np.uint8); o1 = cv2.resize(o2, (W, H), interpolation=cv2.INTER_AREA); m1 = cv2.resize(wm, (W, H)) > .004; z = im.copy(); im[m1] = o1[m1]; fatti[fa] = im; cx, cy = (T @ np.array([S * .5, S * .5, 1])).astype(int); l2 = int(np.hypot(T[0, 0], T[1, 0]) * S); X, Y = max(0, min(W - l2, cx - l2 // 2)), max(0, min(H - l2, cy - l2 // 2)); foto.append((os.path.basename(fa), z[Y:Y + l2, X:X + l2], im[Y:Y + l2, X:X + l2].copy()))
        print(*r)
for f, im in fatti.items(): cv2.imwrite(f, im, [cv2.IMWRITE_WEBP_QUALITY, 90])
if len(sys.argv) > 3:
    L = 190; K = 5; R = (len(foto) + K - 1) // K; o = np.zeros((R * (L + 4), K * (2 * L + 8), 3), np.uint8)
    for i, (t, a, b) in enumerate(foto): X, Y = (i % K) * (2 * L + 8), (i // K) * (L + 4); a, b = (cv2.resize(q, (L, L), interpolation=cv2.INTER_CUBIC) for q in (a, b)); cv2.putText(a, t[:20], (3, 12), 0, .4, (0, 255, 255), 1); o[Y:Y + L, X:X + L] = a; o[Y:Y + L, X + L:X + 2 * L] = b
    cv2.imwrite(sys.argv[3], o, [cv2.IMWRITE_JPEG_QUALITY, 86])
print(len(fatti), 'immagini')
# Le stesse correzioni nei disegni a 8 bit di capitoli e mosse speciali: solo i punti cambiati, con i colori che c'erano già
from PIL import Image
for f, im in fatti.items():
    p8 = f.replace('/hd/', '/').replace('.webp', '.png')
    if '/hd/' not in f or not os.path.exists(p8): continue
    k = PRIMA + '/' + os.path.relpath(p8, V.A).replace('/', '_'); os.path.exists(k) or Image.open(p8).save(k); a = np.array(Image.open(k).convert('RGBA')); h, w = a.shape[:2]; d = (np.abs(im.astype(int) - prima(f)).max(-1) > 14).astype(np.uint8); d = cv2.morphologyEx(d, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); d = cv2.resize(d.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA) > .5
    n = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)[..., ::-1].astype(int); o = cv2.resize(prima(f), (w, h), interpolation=cv2.INTER_AREA)[..., ::-1].astype(int); pal = np.unique(a[a[..., 3] > 0][:, :3], axis=0).astype(int); ys, xs = np.where(d)
    # che colore a 8 bit aveva quel tono: si impara dal disegno di prima, attorno alla testa
    Y0, Y1, X0, X1 = max(0, ys.min() - 20), ys.max() + 20, max(0, xs.min() - 20), xs.max() + 20; T = o[Y0:Y1, X0:X1].reshape(-1, 3); C8 = a[Y0:Y1, X0:X1, :3].reshape(-1, 3)
    for y, x in zip(ys, xs): q = np.argsort(np.abs(T - n[y, x]).sum(1))[:9]; u, c = np.unique(C8[q], axis=0, return_counts=True); a[y, x, :3] = u[c.argmax()]
    Image.fromarray(a).save(p8, optimize=True); print('8 bit', os.path.basename(p8), len(ys))
