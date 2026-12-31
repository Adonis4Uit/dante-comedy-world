"""Cabinati per il computer (0.1.22): dalle illustrazioni 16:9 col riquadro scuro al centro a museo/pc-<id>.webp, e misura del riquadro in src/sala.js. python3 tools/arte/sale.py cartella (con <id>.webp o .png dentro)"""
import json, os, re, sys, glob
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); D = sys.argv[1]; p = R + '/src/sala.js'; s = open(p).read(); T = json.loads(re.search(r'/\*PC9\*/(\{.*?\})/\*FINE\*/', s).group(1))
for f in sorted(glob.glob(D + '/*.webp') + glob.glob(D + '/*.png')):
    n = os.path.basename(f).rsplit('.', 1)[0]; im = Image.open(f).convert('RGB'); a = np.array(im).astype(int).max(-1); h, w = a.shape; b = a < 40; cy, cx = h // 2, w // 2
    def lato(v, da, passo):  # dal centro verso fuori, finché la riga resta scura
        i = da
        while 0 < i < len(v) - 1 and v[i]: i += passo
        return i
    col = b[cy - h // 9:cy + h // 9].mean(0) > .97; rig = b[:, cx - w // 7:cx + w // 7].mean(1) > .97; T[n] = [round(lato(col, cx, -1) / w, 4), round(lato(rig, cy, -1) / h, 4), round(lato(col, cx, 1) / w, 4), round(lato(rig, cy, 1) / h, 4)]
    if im.width > 2400: im = im.resize((2400, round(2400 * h / w)), Image.LANCZOS)
    o = f'{R}/museo/pc-{n}.webp'
    if f.endswith('.webp') and Image.open(f).width <= 2400: open(o, 'wb').write(open(f, 'rb').read())
    else: im.save(o, quality=82, method=6)
    print(n, T[n], os.path.getsize(o) // 1024, 'KB')
open(p, 'w').write(re.sub(r'/\*PC9\*/\{.*?\}/\*FINE\*/', lambda m: '/*PC9*/' + json.dumps(T, separators=(',', ':')) + '/*FINE*/', s))
