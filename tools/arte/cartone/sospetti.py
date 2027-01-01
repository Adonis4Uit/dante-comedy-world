# Cerca i disegni del cartone tagliati male: misura ogni disegno contro il suo fotogramma a 2.5D. uso: python3 tools/arte/cartone/sospetti.py [foglio.jpg]
# Nasce dal caso di Beatrice che spariva quando sparava: «lancia» era solo l'aureola, e «colpito» aveva dentro due Beatrici.
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
J = json.load(open('assets/cartone/cartone.json')); F = J['fogli']; f = J['f']; S = json.load(open('assets/super/super.json')); C = {}
def apri(d, q):
    if d not in C: C[d] = Image.open(d).convert('RGBA')
    return C[d].crop((q[1], q[2], q[1] + q[3], q[2] + q[4]))
def peso(a): b = a.getbbox() or (0, 0, 1, 1); m = np.asarray(a)[..., 3] > 120; return b[2] - b[0], b[3] - b[1], m.sum()
L = []
for k in sorted(f):
    if k not in S or k.startswith(('_', 'sfondi/')): continue
    a, b = apri(f'assets/cartone/{F[f[k][0]]}.webp', f[k]), apri(f'assets/super/s{S[k][0]}.webp', S[k]); za, zb = f[k][7], (S[k][7] if len(S[k]) > 7 else 4)
    wa, ha, na = peso(a); wb, hb, nb = peso(b); R = [wa / za / (wb / zb), ha / za / (hb / zb), na / za ** 2 / (nb / zb ** 2)]; lx = f[k][5] / za - (S[k][5] / zb)
    m = nd.binary_dilation(np.asarray(a)[..., 3] > 120, iterations=2); l, n = nd.label(m); ar = sorted(nd.sum(m, l, range(1, n + 1)), reverse=True) if n else [0]; due = len(ar) > 1 and ar[1] > ar[0] * .45
    if R[0] > 1.75 or R[0] < .55 or R[1] > 1.6 or R[1] < .6 or R[2] > 2.3 or R[2] < .42 or due: L.append((k, a, b, [round(float(x), 2) for x in R], due))
print(len(L), 'sospetti su', len(f)); [print(k, r, 'due pezzi' if d else '') for k, _, _, r, d in L]
if len(sys.argv) > 1:
    V = Image.new('RGB', (8 * 240, -(-len(L) // 8) * 140), (150, 200, 185)); d = ImageDraw.Draw(V)
    for i, (k, a, b, r, _) in enumerate(L):
        x, y = i % 8 * 240, i // 8 * 140
        for j, q in enumerate((b, a)): z = min(112 / q.width, 118 / q.height); q = q.resize((max(1, round(q.width * z)), max(1, round(q.height * z)))); V.paste(q, (x + 4 + j * 118, y + 2), q)
        d.text((x + 4, y + 124), k, fill='black')
    V.save(sys.argv[1], quality=82)
