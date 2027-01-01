"""Dove finisce la coda di Beatrice nel 2.5D (0.1.31): dove fra i capelli e il corpo c'è aria il confine sta in mezzo all'aria, non dentro ai capelli. Ritocca la tabella 32 di CODA25 in src/coda.js."""
import json, re
import numpy as np
from PIL import Image
J = json.load(open('assets/super/super.json')); t = open('src/coda.js').read(); g = re.search(r'CODA25 = (\{.*?\});', t); C = json.loads(re.sub(r'(\d+):\{', r'"\1":{', g.group(1)).replace("'", '"')); F = {}; n = 0
for k, q in C['32'].items():
    e = J.get('bea/' + k)
    if not e: continue
    a = F.setdefault(e[0], np.asarray(Image.open(f'assets/super/s{e[0]}.webp').convert('RGBA')))[e[2]:e[2] + e[4], e[1]:e[1] + e[3], 3] > 90
    for i in range(len(q) - 3):
        r = q[0] + i * 4; v = a[r:r + 4].any(0)
        if not v.any(): continue
        d = np.diff(np.r_[0, v.astype(int), 0]); S, E = np.flatnonzero(d == 1), np.flatnonzero(d == -1); b = q[3 + i]
        if len(S) > 1 and S[1] - E[0] >= 2 and S[0] < b < S[1] and E[0] < min(b + 14, 45): nb = int((E[0] + S[1]) // 2); n += nb != b; q[3 + i] = nb
s = json.dumps({k: v for k, v in C.items()}, separators=(',', ':')); s = re.sub(r'"(\d+)":\{', r'\1:{', s).replace('"', "'"); open('src/coda.js', 'w').write(t.replace(g.group(1), s)); print('righe cambiate', n)
