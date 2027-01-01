"""Figure rifatte una per una: entrano in un foglio nuovo (cr) al posto di quelle vecchie, con lo stesso piede e lo stesso centro. python3 rimetti31.py CARTELLA_FOGLI CARTELLA_FIGURE   (figure: <cartella>__<nome>.webp)"""
import json, os, sys, glob
from PIL import Image
A, D = sys.argv[1:3]; G = sorted(glob.glob(D + '/*__*.webp') + glob.glob(D + '/cattivo1.webp')); V = {}; M = json.load(open(A + '/misure_vecchie31.json')) if os.path.exists(A + '/misure_vecchie31.json') else {}
for f in sorted(glob.glob(A + '/c*.json')):
    b = os.path.basename(f)[:-5]
    if b == 'cr': continue
    J = json.load(open(f)); via = [n for n in J if any(os.path.basename(g)[:-5].replace('__', '/') == n for g in G)]
    for n in via: M[n] = J.pop(n)
    if via: json.dump(J, open(f, 'w'), separators=(',', ':')); print(b, via)
json.dump(M, open(A + '/misure_vecchie31.json', 'w')); P = []
SC = {'sigla/dante': 1.13, 'sigla/bea': 1.07, 'sigla/minosse': 1.06}   # chi era venuto un po' più piccolo
for g in G:
    n = os.path.basename(g)[:-5].replace('__', '/'); r = Image.open(g).convert('RGBA'); k = SC.get(n, 1); P.append((n, r.resize((round(r.width * k), round(r.height * k)), Image.LANCZOS) if k != 1 else r))
P.sort(key=lambda t: -t[1].height); L = 2048; x = y = h = 0; J = {}; pos = []
for n, r in P:
    if x + r.width > L: x = 0; y += h + 2; h = 0
    pos.append((x, y)); x += r.width + 2; h = max(h, r.height)
S = Image.new('RGBA', (L, y + h))
for (n, r), (X, Y) in zip(P, pos): S.paste(r, (X, Y)); _, _, w, hh, ox, oy, z = M[n]; J[n] = [X, Y, r.width, r.height, round(ox + (r.width - w) / 2), oy + r.height - hh, z]
S.save(A + '/cr.webp', quality=84, method=6, alpha_quality=92); json.dump(J, open(A + '/cr.json', 'w'), separators=(',', ':')); print(S.size, J)
