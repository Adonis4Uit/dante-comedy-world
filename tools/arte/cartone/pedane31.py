"""Pedane, nuvole, blocchi e oggetti di scena (0.1.31). Fa il foglio cs della Rubber hose e il foglio s41 del 2.5D.
python3 tools/arte/cartone/pedane31.py CARTELLA_FOGLI CARTELLA_OGGETTI CARTELLA_ASSI   (poi unisci.py, cartone.py e super.py)
Un oggetto di scena (cosa/*) ha in più quattro numeri: il riquadro [x, y, larghezza, altezza] dentro al disegno che va a finire nel riquadro chiesto dal gioco.
Così occhi, punte e maniglie possono uscire e niente si stira. Un'asse (pass_*, asse/*) ha in più quanto è largo un capo e quanto la faccia."""
import glob, json, os, sys
import numpy as np
from PIL import Image
A, O, P = sys.argv[1:4]; SJ = 'assets/super/super.json'; S0 = json.load(open(SJ)); MIS = json.load(open(P + '/misure.json'))
def nome(f): return os.path.basename(f)[:-5].replace('S:', '').replace('__', '/')
# Il corpo di certi oggetti non è tutto il disegno: (x0, y0, x1, y1) in parti del disegno. Chi non c'è si misura da solo.
CORPO = {'cosa/pedana': (0, .30, 1, 1), 'cosa/pedanablu': (0, .24, 1, 1)}
def foglio(pezzi, largo=2048):
    P2 = sorted(pezzi, key=lambda t: -t[1].height); x = y = h = 0; pos = []
    for n, r, e in P2:
        if x + r.width > largo: x = 0; y += h + 2; h = 0
        pos.append((n, r, e, x, y)); x += r.width + 2; h = max(h, r.height)
    S = Image.new('RGBA', (largo, y + h)); J = {}
    for n, r, e, X, Y in pos: S.paste(r, (X, Y)); J[n] = [X, Y, r.width, r.height, *e]
    return S, J
def pulisci(r):
    b = r.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); return r.crop(b)
L = []
for f in sorted(glob.glob(O + '/*.webp')):
    k = nome(f); r = pulisci(Image.open(f).convert('RGBA')); m = S0[k]; W, H = m[3], m[4]; asp = W / H
    if k.startswith('cosa/'):
        c = CORPO.get(k, (0, 0, 1, 1)); bx, by, bw, bh = c[0] * r.width, c[1] * r.height, (c[2] - c[0]) * r.width, (c[3] - c[1]) * r.height; q = bw / bh
        # Fino a un 8% si può stirare senza che si veda; oltre, il riquadro si allarga attorno al disegno.
        if q > asp * 1.08: n = bw / asp / 1.08; by -= (n - bh) / 2; bh = n
        elif q < asp / 1.08: n = bh * asp / 1.08; bx -= (n - bw) / 2; bw = n
        L.append((k, r, [0, 0, 6, round(bx), round(by), round(bw), round(bh)]))
    else:   # si appoggia per terra: stessa altezza di prima, stesso centro
        z = m[7] if len(m) > 7 else 4; h = H / z; zz = r.height / h; L.append((k, r, [round((r.width - W / z * zz) / 2), round(m[6] / z * zz), round(zz, 3)]))
for f in sorted(glob.glob(P + '/*.webp')):
    b = os.path.basename(f)[:-5]
    if b.startswith('S:'): continue
    k = nome(f); r = Image.open(f).convert('RGBA')
    if k in MIS['rubber']: w, h, ml, mt, z, c, fa = MIS['rubber'][k]; L.append((k, r, [ml, mt, z, c, fa])); continue
    if k in ('crepa', 'portone'): r = pulisci(r).resize((136, 136), Image.LANCZOS); L.append((k, r, [4, 4, 8])); continue
    if k.startswith('nuvola'):   # la nuvola cammina: si sale sulle sue spalle
        r = pulisci(r); w = 39 if k == 'nuvola' else 41; z = r.width / w; L.append((k, r, [round(3.6 * z if k == 'nuvola' else 4.6 * z), round(.255 * r.height) - round(2 * z), round(z, 3)])); continue
    m = S0[k]; r = pulisci(r); z = m[7] if len(m) > 7 else 4; W, H = m[3], m[4]; zz = r.height / (H / z) / (1.06 if 'rifl' in k else 1); L.append((k, r, [round((r.width - W / z * zz) / 2), round(r.height - H / z * zz), round(zz, 3)]))
S, J = foglio(L); S.save(A + '/cs.webp', quality=86, method=6, alpha_quality=94); json.dump(J, open(A + '/cs.json', 'w'), separators=(',', ':')); print('cs', S.size, len(J))
for f in sorted(glob.glob(A + '/c?.json')):   # i nomi di prima escono dagli altri fogli
    if f.endswith('cs.json'): continue
    q = json.load(open(f)); via = [n for n in q if n in J]
    if via: [q.pop(n) for n in via]; json.dump(q, open(f, 'w'), separators=(',', ':')); print(os.path.basename(f), 'lascia', via)
# 2.5D
L = []
for f in sorted(glob.glob(P + '/S:*.webp')):
    k = nome(f); w, h, ml, mt, z, c, fa = MIS['super'][k]; L.append((k, Image.open(f).convert('RGBA'), [ml, mt, z, c, fa]))
S, J = foglio(L, 1024); S.save('assets/super/s41.webp', quality=88, method=6, alpha_quality=95)
for k, v in J.items(): S0[k] = [41, *v]
json.dump(S0, open(SJ, 'w'), separators=(',', ':')); print('s41', S.size, list(J))
