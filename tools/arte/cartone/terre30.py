# Terreni del cartone: otto strisce per foglio (2 colonne, 4 righe, fondo bianco) diventano strisce larghe 10 mattonelle che si ripetono in largo e in alto.
# uso: python3 terre30.py foglio.png CARTELLA nome1 nome2 …   → <nome>.webp 800x(38+32)*5: sopra 38 righe di bordo ritagliato (10 stanno sopra al piano), sotto 32 righe di muro
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.cluster.vq import kmeans2
Z = 5; im = Image.open(sys.argv[1]).convert('RGB'); D = sys.argv[2]; S = im.width / 2048
def taglio(e):   # taglio di minima differenza, riga per riga
    C = e.copy(); H, W = C.shape
    for y in range(1, H):
        a = np.roll(C[y - 1], 1); a[0] = 1e9; b = np.roll(C[y - 1], -1); b[-1] = 1e9; C[y] += np.minimum(np.minimum(a, b), C[y - 1])
    p = np.zeros(H, int); p[-1] = C[-1].argmin()
    for y in range(H - 2, -1, -1): q = p[y + 1]; l = max(0, q - 1); p[y] = l + C[y, l:q + 2].argmin()
    return np.clip((np.arange(W)[None] - p[:, None]) / 3 + .5, 0, 1)
def gira(A, ov):   # si ripete in largo
    W1 = A.shape[1] - ov; sx, dx = A[:, :ov], A[:, W1:]; m = taglio(np.abs(sx - dx)[..., :3].sum(-1))[..., None]; B = A[:, :W1].copy(); B[:, :ov] = dx * (1 - m) + sx * m; return B
for n, nome in enumerate(sys.argv[3:]):
    x0, y0 = n % 2 * 1024, n // 2 * 512; Q = np.asarray(im.crop((round(x0 * S), round(y0 * S), round((x0 + 1024) * S), round((y0 + 512) * S)))).astype(float)
    pieno = Q.min(-1) < 225; pieno = nd.binary_opening(pieno, iterations=2); lb, k = nd.label(pieno); sz = nd.sum(pieno, lb, range(1, k + 1)); M = lb == 1 + int(np.argmax(sz)); ys = np.where(M.mean(1) > .5)[0]; xs = np.where(M[ys[0]:ys[-1]].mean(0) > .6)[0]; X0, X1, Y1 = xs[0] + 5, xs[-1] - 4, ys[-1] - 5
    Q = Q[:, X0:X1]; W = Q.shape[1]; pt = W / 176 if W > 900 * S else W / 176; lu = Q @ [.3, .59, .11]
    # il fuori: il bianco che si raggiunge da sopra
    bi = Q.min(-1) > 236; l2, _ = nd.label(bi); fuori = np.isin(l2, [v for v in np.unique(l2[2]) if v]); fuori[Y1:] = False
    bordo = np.array([np.argmax(~fuori[:, x]) for x in range(W)]); med = np.median(bordo); piano = med + 2.6 * pt
    # il bordo di sopra: i colori di lassù contro quelli del muro
    chiaro = lu > 58; a = Q[int(med + 2 * pt):int(med + 9 * pt)][chiaro[int(med + 2 * pt):int(med + 9 * pt)]]; b = Q[int(med + 34 * pt):Y1][chiaro[int(med + 34 * pt):Y1]]
    rng = np.random.default_rng(3); a = a[rng.choice(len(a), 4000)]; b = b[rng.choice(len(b), 6000)]; ka = kmeans2(a, 5, seed=3, minit='++')[0]; kb = kmeans2(b, 7, seed=3, minit='++')[0]
    d = lambda K: np.min([np.abs(Q - c).sum(-1) for c in K], 0); cop = (d(ka) < d(kb)) & chiaro & ~fuori; cop[:int(med + 5.5 * pt)] |= ~fuori[:int(med + 5.5 * pt)]; cop[int(med + 27 * pt):] = False
    c2 = nd.binary_closing(nd.binary_opening(cop, iterations=3), iterations=int(.95 * pt)); l3, _ = nd.label(c2); c2 = l3 == l3[int(med + 3 * pt), W // 2]; c2 = nd.binary_fill_holes(c2); c2 = nd.binary_dilation(c2, iterations=int(.85 * pt)) & ~fuori; c2[:int(med + 5 * pt)] = ~fuori[:int(med + 5 * pt)]
    al = nd.gaussian_filter(c2.astype(float), 1.0); al = np.where(nd.binary_dilation(fuori, iterations=2), np.clip((250 - Q.min(-1)) / 60, 0, 1) * ~fuori, al); giu = np.where(c2.any(1))[0][-1]
    R = np.dstack([Q, al * 255]); R[..., :3] = np.where((al < .999)[..., None] & nd.binary_dilation(fuori, iterations=3)[..., None], np.minimum(R[..., :3], 40), R[..., :3])
    ov = W / 11; G = gira(R, int(ov)); T = G.shape[1] / 10 / 16
    cima = Image.fromarray(np.clip(G, 0, 255).astype('uint8')).crop((0, round(piano - 10 * T), G.shape[1], round(piano + 28 * T))).resize((800, 38 * Z), Image.LANCZOS)
    y2 = max(giu + 3, piano + 15 * T); N = G[int(y2):Y1, :, :3]; alt = 32 * T; ovv = N.shape[0] - alt; note = ''
    if ovv < 3 * T: note = ' muro corto: %.1f' % (N.shape[0] / T); N = G[int(Y1 - 36 * T):Y1, :, :3]; ovv = N.shape[0] - alt
    N = np.transpose(gira(np.transpose(N, (1, 0, 2)), int(ovv)), (1, 0, 2)); muro = Image.fromarray(np.clip(N, 0, 255).astype('uint8')).resize((800, 32 * Z), Image.LANCZOS)
    O = Image.new('RGBA', (800, 70 * Z)); O.paste(cima, (0, 0)); O.paste(muro, (0, 38 * Z)); O.save(f'{D}/{nome}.webp', quality=84, method=6); print(nome, W, 'bordo fino a %.1f' % ((giu - piano) / T), note)
