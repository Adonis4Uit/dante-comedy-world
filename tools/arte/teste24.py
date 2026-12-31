# Le teste del personaggio su misura (0.1.24): tre facce ciascuna (calma, urlo, occhi chiusi). python3 tools/arte/teste24.py CARTELLA_FOGLI CARTELLA_USCITA
# Colori-chiave: pelle, pelo, metallo blu; capelli fucsia; cappuccio di Dante verde (segue la veste). Tutto a 8 punti per punto: serve anche ai ritratti.
import sys, os, json, pickle, numpy as np
from PIL import Image
from scipy import ndimage as nd
A, U = sys.argv[1], sys.argv[2]
FOGLI = {'t0': ['dante', 'spettinato', 'virgilio', 'bea'], 't1': ['saggio', 'cavaliere', 'mimo', 'burattino'], 't2': ['pulcinella', 'scheletro', 'robot', 'fantasma'], 't3': ['pecora', 'gufo', 'pinguino', 'diavolo'], 't4': ['volpe', 'gatto', 'toro', 'medusa'], 't5': ['ragazza', 'ragazzo', 'riccia', 'afro'], 't6': ['nonna', 'punk', 'principessa', 'rana']}
def hsv(a):
    r, v, b = [a[..., i].astype(np.float32) / 255 for i in range(3)]; M = np.max([r, v, b], 0); m = np.min([r, v, b], 0); d = M - m; dd = np.where(d == 0, 1, d)
    h = np.where(M == r, ((v - b) / dd) % 6, np.where(M == v, (b - r) / dd + 2, (r - v) / dd + 4)) * 60; return np.where(d == 0, 0, h), np.where(M == 0, 0, d / np.maximum(M, 1e-6)), M
def zone(a, verde):
    H, s, v = hsv(a); z = np.zeros(H.shape, 'uint8'); c = s * v > .1; z[c & (H >= 200) & (H < 262) & (s > .36)] = 1; z[c & (H >= 283) & (H < 346) & (s > .42)] = 4
    if verde: z[c & (H >= 100) & (H < 172) & (s > .45)] = 2
    return z
def premul(a, sz):
    a = a.astype(np.float32); a[..., :3] *= a[..., 3:] / 255; t = np.stack([np.array(Image.fromarray(a[..., i]).resize(sz, Image.LANCZOS)) for i in range(4)], -1); x = np.maximum(t[..., 3:], 1); t[..., :3] = np.where(t[..., 3:] > 1, t[..., :3] * 255 / x, 0); return t.clip(0, 255)
if __name__ == '__main__':
    O = {}
    for f, L in FOGLI.items():
        p = f'{A}/{f}.webp'
        if not os.path.exists(p): continue
        im = Image.open(p).convert('RGBA'); F = np.array(im); al = F[..., 3]; lab, n = nd.label(nd.binary_dilation(al > 60, iterations=1)); I = range(1, n + 1); cm = nd.center_of_mass(al > 60, lab, I); pe = nd.sum(al > 60, lab, I)
        for j, nome in enumerate(L):
            for i in range(3):
                ids = [q + 1 for q in range(n) if pe[q] > 40 and int(min(3, cm[q][0] / im.height * 4)) == j and int(min(2, cm[q][1] / im.width * 3)) == i]; m = np.isin(lab, ids); ys, xs = np.nonzero(m & (al > 60)); x0, y0, x1, y1 = xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3; x0, y0 = max(0, x0), max(0, y0)
                a = F[y0:y1, x0:x1].copy(); a[~m[y0:y1, x0:x1]] = 0; O[nome, i] = (a, zone(a, nome == 'dante'))
    pickle.dump(O, open(U + '/teste.pkl', 'wb')); print(len(O), {k: v[0].shape[:2] for k, v in O.items() if k[1] == 0})
