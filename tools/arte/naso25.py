"""Il naso di Virgilio nella sigla a 16 e 8 bit (0.1.25): il ritratto grande non ce l'aveva. I disegni di prima restano in assets/hd/vprima e assets/vprima (sigla.png). python3 tools/arte/naso25.py"""
import os, shutil, sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); sys.path.insert(0, R + '/tools'); from otto import fai
A = R + '/assets/'
for d in ('hd/', ''):
    if not os.path.exists(A + d + 'vprima/sigla.png'): shutil.copy(A + d + 'sigla/virgilio.png', A + d + 'vprima/sigla.png')
a = np.array(Image.open(A + 'hd/vprima/sigla.png').convert('RGBA')); H, W = a.shape[:2]; K, P, O = (0, 0, 0, 255), (252, 184, 136, 255), (232, 140, 84, 255); S = 8
def forma(f): m = Image.new('L', (W * S, H * S)); f(ImageDraw.Draw(m)); return np.asarray(m.resize((W, H), Image.LANCZOS)) > 127
q = lambda *v: [c * S for c in v]
naso = forma(lambda d: (d.polygon([(x * S, y * S) for x, y in ((121, 103), (127, 100), (138, 99), (152, 100), (159, 106), (159, 113), (152, 120), (142, 122), (133, 119), (125, 116))], fill=255), d.ellipse(q(138, 98, 162, 123), fill=255), d.ellipse(q(120, 103, 138, 120), fill=255)))
orlo = nd.binary_dilation(naso, np.ones((3, 3)), iterations=2) & ~naso; Y, X = np.mgrid[0:H, 0:W]; dentro = (X < 135)
pelle = (a[..., 3] > 0) & (a[..., 0] > 230) & (a[..., 2] < 190) & (a[..., 1] > 150)
# via il bordo vecchio della faccia e l'ombra dell'occhio destro sotto al naso
a[naso] = P; fuori = orlo & ~((X < 124) & (Y < 104)) & ~((X < 136) & (Y < 100)); a[fuori] = K
omb = forma(lambda d: d.arc(q(126, 104, 140, 119), 20, 120, fill=255, width=2 * S)); a[omb] = K
luce = forma(lambda d: d.ellipse(q(148, 103, 153, 107), fill=255)); a[luce] = (255, 220, 184, 255)
im = Image.fromarray(a); im.save(A + 'hd/sigla/virgilio.png', optimize=True); fai(im).save(A + 'sigla/virgilio.png', optimize=True); print(im.size, Image.open(A + 'sigla/virgilio.png').size)
# La cornice a pixel del telefono: insegna in alto e colonna di destra. Originali in vprima.
def cornice(f, A1, B1, ponte, alto):
    v = A + 'hd/vprima/' + os.path.basename(f); os.path.exists(v) or shutil.copy(A + f, v); a = np.array(Image.open(v).convert('RGBA')); H, W = a.shape[:2]; P2 = (248, 184, 136, 255) if 'lato' in f else tuple(int(c) for c in a[132, 285])
    F = lambda fn: (lambda m: (fn(ImageDraw.Draw(m)), np.asarray(m.resize((W, H), Image.LANCZOS)) > 127)[1])(Image.new('L', (W * 8, H * 8))); el = lambda c: [(c[0] - c[2]) * 8, (c[1] - c[3]) * 8, (c[0] + c[2]) * 8, (c[1] + c[3]) * 8]
    n = F(lambda d: (d.ellipse(el(A1), fill=255), d.ellipse(el(B1), fill=255), d.polygon([(x * 8, y * 8) for x, y in ponte], fill=255))); Y, X = np.mgrid[0:H, 0:W]; o = nd.binary_dilation(n, np.ones((3, 3))) & ~n & ~((X < alto[0]) & (Y < alto[1])); a[n] = P2; a[o] = K; r = B1; na = F(lambda d: d.arc(el((r[0] + r[2] * 1.15, r[1] + .6, r[2] * .8, r[3] * .75)), 10, 130, fill=255, width=9)); a[na] = K; Image.fromarray(a).save(A + f, optimize=True)
cornice('pelle/insegna.png', (301.5, 134, 8.6, 6.3), (293.5, 134, 4.8, 4), ((290, 129), (296, 128), (304, 128), (302, 138), (292, 137)), (292, 132))
cornice('pelle/lato_virgilio.png', (88, 46.7, 5.6, 4.4), (82.5, 46.5, 3.6, 3), ((80, 43.5), (85, 42.5), (90, 42.6), (88, 49), (82, 49)), (82, 45))
