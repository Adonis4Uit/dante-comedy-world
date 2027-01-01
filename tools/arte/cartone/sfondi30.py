# Divide i fogli di quattro sfondi (2 per 2, divisi da strisce bianche) e li salva a 1280x720. uso: python3 sfondi30.py USCITA CARTELLA   (CARTELLA/sa.png …)
import os, sys
import numpy as np
from PIL import Image
U, C = sys.argv[1:3]; os.makedirs(U, exist_ok=True)
G = {'sa': '- spiaggia acheronte3 limbo', 'sb': 'posta limbo3 lussuria tunnel', 'sc': 'lussuria3 gola cucina gola3', 'sd': 'avarizia miniera avarizia3 dite', 'se': 'mercato dite3 malebolge lunapark', 'sf': 'malebolge3 ghiaccio pista cocito3', 'sg': 'firenze selva3 paradiso stelle', 'sh': 'teatro biblioteca autogrill quinte', 'si': 'fogne treno sogno epoche', 'sj': 'scalata sabbione purgatorio binari', 'sk': 'stige lava volo secoli', 'sl': 'circuiti terzine pennarello acheronte', 'sm': 'bottega mappa titolo palco', 'sn': 'cielo tavola sala cella', 'so': 'asta patente silenzio studio', 'ca1': 'copertine__paradiso copertine__selva copertine__acheronte copertine__limbo', 'ca2': 'copertine__lussuria copertine__gola copertine__avarizia copertine__dite', 'ca3': 'copertine__malebolge copertine__cocito sfondi__paradiso3 sfondi__discesa', 'sp1': 'speciale__commedia speciale__svenimento speciale__cerchi speciale__cavallo', 'sp2': 'speciale__lezione speciale__comitiva speciale__concerto speciale__arpe', 'sp3': 'speciale__tuffo sfondi__splash_b sfondi__splash_db sfondi__splash_dv', 'sp': 'ovest futuro - -'}
for n, L in G.items():
    p = f'{C}/{n}.png'
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGB'); W, H = im.size; a = np.asarray(im).astype(int).min(2)
    for i, k in enumerate(L.split()):
        if k == '-': continue
        cx, cy = (i % 2 * 2 + 1) * W // 4, (i // 2 * 2 + 1) * H // 4
        def lim(c, d, asse):   # dal centro verso fuori: il bordo comincia dove quasi tutta la riga è bianca
            j = c + d * (W if asse else H) // 6
            while 0 <= j < (W if asse else H):
                r = a[cy - 200:cy + 200, j] if asse else a[j, cx - 400:cx + 400]
                if (r > 236).mean() > .9: break
                j += d
            return j
        x0, x1, y0, y1 = lim(cx, -1, 1) + 9, lim(cx, 1, 1) - 8, lim(cy, -1, 0) + 9, lim(cy, 1, 0) - 8; w, h = x1 - x0, y1 - y0
        if w / h > 16 / 9: d = round(w - h * 16 / 9) // 2; x0 += d; x1 -= d
        else: d = round(h - w * 9 / 16); y0 += d // 2; y1 -= d - d // 2
        im.crop((x0, y0, x1, y1)).resize((1280, 720), Image.LANCZOS).save(f'{U}/{k}.webp', quality=int(os.environ.get('Q', 72)), method=6); print(k, end=' ')
