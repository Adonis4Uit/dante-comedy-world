"""Dove finisce la coda di Beatrice e dove comincia lei, riga per riga, in ogni disegno a 8 e a 16 bit. Scrive src/coda.js, che fa muovere la coda vera del disegno invece di aggiungerne un'altra. python3 tools/arte/coda_bea.py [foto.png]"""
import json, os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); NOMI = 'fermo0 fermo1 corsa0 corsa1 corsa2 corsa3 passo0 passo1 passo2 passo3 salto lancia mirasu0 mirasu1 miradiag0 miradiag1 guarda guardasu spinge chitarra strimpella colpito saluta vittoria elettrica classica infernale alza alzainf aspetta occhi duello0 duello1 asta0 asta1'.split()
def taglia(f, k):
    return max((taglia9(f, k, d) for d in range(0, 7 * k)), key=lambda q: len(q[1]) - q[0] * .4)
def taglia9(f, k, giu):
    a = np.asarray(Image.open(f).convert('RGBA')).astype(int); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3] > 0; H, W = al.shape
    giallo = al & (r > 200) & (g > 120) & (b < 110) & (r - b > 120) & ~((g < 170) & (b > 60)); nero = al & (r < 40) & (g < 40) & (b < 50)
    # la testa: dal riccio in alto (sotto l'aureola) alla spalla
    l, n = nd.label(nero, np.ones((3, 3))); gr = nd.sum(nero, l, range(n + 1)); macchia = nero & np.isin(l, np.where(gr <= 2 * k * k)[0]); pieno = giallo | macchia
    pelle = al & (r > 220) & (g > 150) & (b > 90) & (b < 190); yp = np.where(pelle.sum(1) >= 2 * k)[0]; cima = max(0, yp.min() - 4 * k) if len(yp) else 8 * k; r0 = cima + 1 * k + giu
    xb = []; ultimo = None; corpo = al & ~giallo & ~nero
    for y in range(r0, H):
        op = np.where(al[y])[0]
        if not len(op): break
        lim = None; x = op[0]; tetto = W if ultimo is None else ultimo + 1; buchi = 0
        while x < W and x <= tetto and not corpo[y, x]:
            if giallo[y, x]: lim = x; buchi = 0
            elif ultimo is None and nero[y, x] and not macchia[y, x] and lim is not None: break
            elif lim is not None:
                buchi += 1
                if buchi > 2 * k: break
            x += 1
        if lim is None: break
        if ultimo is not None and lim > ultimo + 1: lim = ultimo + 1
        ultimo = lim; xb.append(int(min(lim + 1, W - 1)))
    return r0, xb, a
def linea(xa, xb, k):
    # il filo di mezzo della coda, in punti del gioco: quanto si sposta dalla radice, come a·t + b·t² (t da 0 a 1)
    c = (np.array(xa) + np.array(xb)) / 2 / k; n = len(c); t = np.arange(n) / max(1, n - 1); r = np.median(c[:max(2, n // 8)]); A = np.stack([t, t * t], 1); s = np.linalg.lstsq(A, c - r, rcond=None)[0]; return [round(float(v), 1) for v in s]
D = {}; fogli = []; sin = lambda a, r0, n: [int(np.where(a[r0 + i, :, 3] > 0)[0][0]) for i in range(n)]
for k, d in ((1, 'assets/bea/'), (2, 'assets/hd/bea/')):
    D[k * 8] = {}
    for n in NOMI:
        f = f'{R}/{d}{n}.png'
        if not os.path.exists(f): continue
        r0, xb, a = taglia(f, k)
        if k == 2:  # il disegno a 16 bit è grande il doppio: vale il taglio a 8 bit, spostato sulla riga nera più vicina
            if n not in D[8]: continue
            q = D[8][n]; r0 = q[0] * 2; H, W = a.shape[:2]; xb = []
            for y in range(r0, min(H, r0 + 2 * (len(q) - 3))):
                c = min(W - 1, 2 * q[3 + (y - r0) // 2] + 1); v = [x for x in (c, c - 1, c + 1, c - 2, c + 2) if 0 <= x < W and a[y, x, 3] and a[y, x, :3].max() < 50]; xb.append(int(v[0] if v else c))
        if len(xb) < 9 * k: print('salto', k, n, len(xb)); continue
        for _ in range(2 * k):  # la riga nera sotto la punta va con la coda
            y = r0 + len(xb); v = np.where(a[y, :, 3] > 0)[0] if y < a.shape[0] else []
            if len(v) and v[0] <= xb[-1] and a[y, v[0], :3].max() < 50: xb.append(min(xb[-1], int(next((q - 1 for q in range(v[0], a.shape[1]) if not a[y, q, 3] or a[y, q, :3].max() >= 50), xb[-1])))) 
            else: break
        libera = lambda i, x: x + 1 if x + 1 < a.shape[1] and not a[r0 + i, x + 1, 3] else x  # dove la coda pende libera anche il suo bordo va con lei
        xb = [libera(i, x) for i, x in enumerate(xb)]
        D[k * 8][n] = [int(r0)] + linea(sin(a, r0, len(xb)), xb, k) + xb; im = a.astype(np.uint8).copy()
        for i, x in enumerate(xb): im[r0 + i, :x + 1, 0] = im[r0 + i, :x + 1, 0] // 3
        fogli.append((k, n, Image.fromarray(im)))
# La 2.5D: stesso taglio, cercato nel biondo vero. Una misura ogni punto del gioco (quattro punti del disegno).
S = json.load(open(R + '/assets/super/super.json')); S = S.get('f') or S; F8 = {n: Image.open(f'{R}/assets/bea/{n}.png').size for n in NOMI if os.path.exists(f'{R}/assets/bea/{n}.png')}; D[32] = {}; aperti = {}
for n in D[8]:
    q = S.get('bea/' + n)
    if not q: continue
    im = aperti.setdefault(q[0], Image.open(f'{R}/assets/super/s{q[0]}.webp').convert('RGBA')).crop((q[1], q[2], q[1] + q[3], q[2] + q[4])); a = np.asarray(im).astype(int); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3] > 90; H, W = al.shape
    biondo = al & (r > 72) & (b < r * .56) & (g > r * .5) & (g < r * .95); biondo = nd.binary_closing(biondo, iterations=2) & al; l, m = nd.label(biondo); gr = nd.sum(biondo, l, range(m + 1)); biondo &= np.isin(l, np.where(gr > 60)[0]); 
    xs = np.array([np.where(biondo[y])[0][0] if biondo[y].any() else 999 for y in range(H)]); r8 = D[8][n]; r0 = r8[0] * 4 + 8; r0 = min(r0, H - 60); xb = []; ult = None
    for y in range(r0, H):
        op = np.where(al[y])[0]
        if not len(op): break
        x = op[0]; fine = None; no = 0; tetto = min(W, (ult + 4) if ult is not None else int(op[0] + 62))
        while x < tetto:
            if biondo[y, x]: fine = x; no = 0
            else:
                no += 1
                if no > (5 if fine is not None else 9): break
            x += 1
        if fine is None:
            if ult is not None and any(biondo[y:y + 6, :max(1, ult)].any(1)): fine = ult
            else: break
        ult = fine if ult is None else min(fine, ult + 3); xb.append(int(ult))
    xb = nd.median_filter(nd.grey_closing(np.array(xb), 33, mode='nearest'), 9, mode='nearest').astype(int).tolist() if len(xb) > 9 else xb
    corpo = nd.binary_opening(al & ~biondo & ((a[..., :3].max(-1) < 78) | (r - b < 45) | ((b > r * .56) & (r > 120))), np.ones((3, 4))); xs0 = [int(np.where(al[r0 + i])[0][0]) for i in range(len(xb))]
    lim = np.array([next((int(q) for q in np.where(corpo[r0 + i])[0] if q > xs0[i] + 5), W) for i in range(len(xb))]); xb = nd.uniform_filter1d(nd.minimum_filter1d(np.minimum(np.array(xb), lim), 5).astype(float), 7).astype(int).tolist()
    if len(xb) < 45: print('salto 32', n, len(xb)); continue
    D[32][n] = [int(r0)] + linea([int(np.where(al[r0 + i])[0][0]) for i in range(len(xb))], xb, 4) + xb[::4]; o = a.astype(np.uint8).copy()
    for i, x in enumerate(xb): o[r0 + i, :x + 1, 0] = o[r0 + i, :x + 1, 0] // 3
    fogli.append((3, n, Image.fromarray(o)))
if len(sys.argv) > 1:
    o = Image.new('RGB', (1600, 1500), (90, 140, 180)); x = y = h = 0
    for k, n, im in fogli:
        if len(sys.argv) > 2 and str(k) not in sys.argv[2]: continue
        im = im.resize((im.width * 6 // k, im.height * 6 // k), 0) if k < 3 else im
        if x + im.width > 1600: x = 0; y += h + 4; h = 0
        o.paste(im, (x, y), im); x += im.width + 4; h = max(h, im.height)
    o.save(sys.argv[1])
# La colonna di ogni riga che si può allungare senza rompere il disegno: un punto biondo vicino al mezzo della coda (solo 8 e 16 bit)
A62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; COL = {}
for k, d in ((1, 'assets/bea/'), (2, 'assets/hd/bea/')):
    COL[k * 8] = {}
    for n, q in D[k * 8].items():
        a = np.asarray(Image.open(f'{R}/{d}{n}.png').convert('RGBA')).astype(int); s = ''; prima = None
        for i, b in enumerate(q[3:]):
            y = q[0] + i; op = np.where(a[y, :b + 1, 3] > 0)[0]; x0 = int(op[0]) if len(op) else 0; m = (x0 + b) / 2; m = m if prima is None else (m + prima) / 2; gi = [x for x in range(x0 + 1, b) if a[y, x, 3] and a[y, x, 0] > 200 and a[y, x, 2] < 110]; x = min(gi, key=lambda x: abs(x - m)) if gi else int(round((x0 + b) / 2)); prima = x; s += A62[min(61, x)]
        COL[k * 8][n] = s
C = json.dumps(COL, separators=(',', ':')).replace('"8"', '8').replace('"16"', '16').replace('"', "'"); open('/tmp/col.js', 'w').write(C); print('colonne', len(C))
T = json.dumps(D, separators=(',', ':')).replace('"8"', '8').replace('"16"', '16').replace('"32"', '32').replace('"', "'"); print({k: len(v) for k, v in D.items()}, len(T)); open('/tmp/coda.js', 'w').write(T)
