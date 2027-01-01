"""Copertina «Drago» (0.1.27): Beatrice con una coda sola. Dal disegno nuovo si prende solo la zona di Beatrice, il resto resta quello di prima punto per punto.
python3 tools/arte/drago27.py NUOVO_t NUOVO_n NUOVO_w   (immagini già della misura giusta; quella di n può essere il ritaglio 320,225-690,625)"""
import sys, numpy as np; from PIL import Image, ImageFilter
from scipy import ndimage as nd
R = 'assets/copertine/'; Z = dict(t=(258, 236, 640, 605), n=(322, 228, 688, 622), w=(594, 62, 826, 372))
for k, f in zip('tnw', sys.argv[1:]):
    a = Image.open(f'{R}drago0_{k}.webp').convert('RGB'); b = Image.open(f).convert('RGB')
    if b.size != a.size: c = a.copy(); c.paste(b, (320, 225)); b = c
    A = np.asarray(a).astype(float); B = np.asarray(b).astype(float); x0, y0, x1, y1 = Z[k]
    # di quanto si è spostato il disegno: si prova da -4 a 4 punti sul bordo della zona
    gA, gB = A.mean(2), B.mean(2); best = None
    for dx in range(-4, 5):
        for dy in range(-4, 5):
            q = np.roll(gB, (dy, dx), (0, 1))[y0 + 6:y1 - 6, x0 + 6:x1 - 6]; e = np.median(abs(q - gA[y0 + 6:y1 - 6, x0 + 6:x1 - 6])); best = min(best or (9e9,), (e, dx, dy))
    B = np.roll(B, (best[2], best[1]), (0, 1)); d = nd.uniform_filter(abs(A - B).max(2), 5)
    m = np.zeros(d.shape); m[y0:y1, x0:x1] = d[y0:y1, x0:x1] > 26; m = nd.binary_closing(nd.binary_opening(m, iterations=1), iterations=8); L, n = nd.label(m); s = nd.sum(m, L, range(1, n + 1)); m = np.isin(L, [i + 1 for i in range(n) if s[i] > 260]); m = nd.binary_fill_holes(nd.binary_dilation(m, iterations=5)); z = np.zeros_like(m); z[y0:y1, x0:x1] = 1; m = nd.gaussian_filter((m & z).astype(float), 1.6)[..., None]
    o = Image.fromarray((A * (1 - m) + B * m).clip(0, 255).astype('uint8')); o.save(f'{R}drago_{k}.webp', quality=90, method=6); print(k, best, 'cambiato', round(float(m.mean()) * 100, 1), '%')
