"""Disegni della 0.1.18: pose di chi mira in alto, in diagonale e in basso (mira.webp + mira.json) e ritratti ripuliti (rit18.webp), da 4 punti per punto alle tre grafiche.
uso: python3 tools/arte/mira18.py cartella [numero del foglio super]"""
import json, os, sys
import numpy as np
from PIL import Image, ImageEnhance
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); sys.path.insert(0, R + '/tools'); from otto import fai
D = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 7; A = R + '/assets/'; J = json.load(open(D + '/mira.json')); F = Image.open(D + '/mira.webp').convert('RGBA')
def ridotto(im, sz):
    a = np.array(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; t = np.array(Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA').resize(sz, Image.LANCZOS)).astype(np.float32); al = t[..., 3:]; t[..., :3] = np.where(al > 0, t[..., :3] * 255 / np.maximum(al, 1), 0); return t.clip(0, 255).astype('uint8')
PX = Image.open(D + '/px18.png').convert('RGBA'); PJ = json.load(open(D + '/px18.json'))  # le stesse pose ridisegnate a 16 bit (px18_taglia.py)
S = json.load(open(A + 'super/super.json')); S = {k: v for k, v in S.items() if v[0] != N}; anc = json.load(open(A + 'ancore.json')); x = y = h = 0; P = []
def metti(n, q, l=0, t=0):
    global x, y, h
    if x + q.width > 1400: x = 0; y += h + 2; h = 0
    P.append((q, x, y)); S[n] = [N, x, y, q.width, q.height, l, t]; x += q.width + 2; h = max(h, q.height)
for n, (a, b, w, k, ax) in sorted(J.items(), key=lambda q: -q[1][3]):
    im = F.crop((a, b, a + w, b + k)); X, Y, W, Q, px = PJ[n]; hd = PX.crop((X, Y, X + W, Y + Q)); hd.save(A + 'hd/' + n + '.png', optimize=True); fai(hd).save(A + n + '.png', optimize=True); anc[n] = px
    metti(n, im, round((ax - px) * 4), im.height - Q * 2)  # il disegno a 4 punti si appoggia sulla stessa ancora e sugli stessi piedi
# ritratti ripuliti (Dante) e uniformati (Virgilio), anche a 16 e 8 bit
RIT = [('dante2', 'rit18', 0), ('dante3', 'rit18', 1), ('dante5', 'rit18', 2), ('dante10', 'rit18', 3), ('dante7', 'rit18', 5)] + [('virgilio%d' % i, 'virg18', i) for i in range(12)]; FG = {}
for r, f, i in RIT: S.pop('ritratti/' + r, None)
for r, f, i in RIT:
    G = FG.setdefault(f, Image.open(f'{D}/{f}.webp').convert('RGBA')); metti('ritratti/' + r, G.crop((i * 128, 0, i * 128 + 128, 128)))
    p = f'{D}/pr_{r}.png'
    if os.path.exists(p): hd = Image.open(p).convert('RGBA'); hd.save(A + 'hd/ritratti/' + r + '.png', optimize=True); fai(hd).save(A + 'ritratti/' + r + '.png', optimize=True)
M = Image.new('RGBA', (1400, y + h))
for q, a, b in P: M.paste(q, (a, b))
M.save(A + f'super/s{N}.webp', quality=90, method=6, alpha_quality=90); json.dump(S, open(A + 'super/super.json', 'w'), separators=(',', ':')); json.dump(anc, open(A + 'ancore.json', 'w'), indent=0, ensure_ascii=False)
print(len(J), 'pose', len(RIT), 'ritratti', os.path.getsize(A + f'super/s{N}.webp') // 1024, 'KB', M.size)
