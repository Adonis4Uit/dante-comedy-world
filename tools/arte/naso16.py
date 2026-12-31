"""Accenno di naso per il Virgilio a 16 e 8 bit (0.1.22). La prima volta mette via i disegni di prima in assets/hd/vprima e assets/vprima: da lì si riparte sempre.
python3 tools/arte/naso16.py"""
import os, shutil, sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); sys.path.insert(0, R + '/tools'); from otto import fai
A = R + '/assets/'
for d in ('hd/', ''):
    if not os.path.isdir(A + d + 'vprima'): shutil.copytree(A + d + 'virgilio', A + d + 'vprima')
K, P = (0, 0, 0, 255), (252, 184, 136, 255)
# nome: (riga dell'occhio, colonna del bordo della faccia, pulisci la faccia sotto gli occhi, sposta il naso in su/giù)
N = dict(fermo0=(18, 25, 1, 0), abbassa=(21, 38, 1, 0), balla0=(17, 29, 2, 0), balla1=(16, 28, 2, 0), boh=(18, 33, 1, 0), clessidra=(17, 25, 1, 0), corsa0=(18, 28, 1, 0), corsa1=(17, 25, 1, 0), lancia=(19, 37, 1, 0), lanterna=(18, 25, 1, 0), picnic=(16, 30, 1, 0), plana=(20, 36, 1, 0), salto=(20, 34, 1, 0), scudo=(18, 24, 1, 0), vortice=(20, 33, 2, 0))
F = ['p', 'pk', 'ppk', 'pppk', 'pppppk', 'pppppk', 'ppppk', 'kkkk']
anc = json.load(open(A + 'ancore.json')); vero = lambda q: q[..., 3] > 0
def naso(n, a):
    y, x, pul, su = N[n]; h, w = a.shape[:2]; piu = max(0, x + 7 - w); piu += piu % 2
    if piu: a = np.concatenate([a, np.zeros((h, piu, 4), a.dtype)], 1); anc.setdefault('virgilio/' + n, w // 4)
    pelle = lambda q: (q[..., 3] > 0) & (abs(q[..., 0].astype(int) - 252) < 20) & (abs(q[..., 1].astype(int) - 184) < 26) & (abs(q[..., 2].astype(int) - 136) < 40)
    scuro = vero(a) & (a[..., :3].astype(int).sum(-1) < 200); lab, k = nd.label(scuro, np.ones((3, 3)))
    for i, s in enumerate(nd.find_objects(lab)):  # via i puntini sparsi sulle guance
        m = lab[s] == i + 1; ys, xs = s
        if ys.start > y + 1 and ys.stop < y + 11 and xs.start > x - 17 and xs.stop <= x - 6 and m.sum() <= 4 and pelle(a[max(0, ys.start - 1):ys.stop + 1, max(0, xs.start - 1):xs.stop + 1])[~nd.binary_dilation(np.pad(m, 1))].all(): a[s][m] = P
    if pul == 2:  # il naso di prima era uno sgorbio che pareva un baffo: si pulisce e si rifà la bocca
        orlo = nd.binary_dilation(~vero(a), iterations=3)[y + 3:y + 10, x - 12:x]; z = a[y + 3:y + 10, x - 12:x]; z[(z[..., :3].astype(int).sum(-1) < 200) & (z[..., 3] > 0) & ~orlo] = P; a[y + 7, x - 9:x - 4] = K
    for j, r in enumerate(F):
        Y = y - 1 + j + su
        for i, c in enumerate(r): a[Y, x + i] = K if c == 'k' else P
        if j < 7: a[Y, x - 1] = P
    a[y + 5 + su, x - 3] = K; a[y + 6 + su, x - 2:x] = K; return a
# Teste piegate: il naso è una punta che va da (x0, y0) a (x1, y1)
T = dict(guarda=(28, 20, 34, 19), guardasu=(27, 11, 33, 6), mirasu0=(24, 15, 28, 11), mirasu1=(27, 14, 31, 10), miradiag0=(30, 13, 35, 11), miradiag1=(28, 14, 33, 12), colpito=(28, 15, 34, 13), miragiu=(35, 24, 39, 29))
def punta(n, a):
    x0, y0, x1, y1 = T[n]; h, w = a.shape[:2]; piu = max(0, max(x0, x1) + 4 - w); piu += piu % 2
    if piu: a = np.concatenate([a, np.zeros((h, piu, 4), a.dtype)], 1); anc.setdefault('virgilio/' + n, w // 4)
    Y, X = np.mgrid[0:h, 0:w + piu]; t = np.clip(((X - x0) * (x1 - x0) + (Y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1); d = np.hypot(X - x0 - t * (x1 - x0), Y - y0 - t * (y1 - y0)); m = d <= 3.1 - 1.5 * t; o = nd.binary_dilation(m) & ~m
    pelle = (a[..., 3] > 0) & (a[..., 0] > 230) & (a[..., 2] < 180) & (a[..., 1] > 150); a[o & (~pelle | (t > .45))] = K; a[m] = P; return a
for n in T:
    im = Image.fromarray(punta(n, np.array(Image.open(A + 'hd/vprima/' + n + '.png').convert('RGBA')))); im.save(A + 'hd/virgilio/' + n + '.png', optimize=True); fai(im).save(A + 'virgilio/' + n + '.png', optimize=True)
for n in N:
    a = np.array(Image.open(A + 'hd/vprima/' + n + '.png').convert('RGBA')); im = Image.fromarray(naso(n, a)); im.save(A + 'hd/virgilio/' + n + '.png', optimize=True); fai(im).save(A + 'virgilio/' + n + '.png', optimize=True)
json.dump(anc, open(A + 'ancore.json', 'w'), indent=0, ensure_ascii=False); print(len(N), 'nasi')
