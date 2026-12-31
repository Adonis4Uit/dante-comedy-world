"""Mosaico di controllo: ogni nemico/boss a 16 bit (sopra) e in 2.5D (sotto), per vedere se guardano dalla stessa parte. python3 tools/prove/versi.py nemici|boss uscita.png [da] [quanti]"""
import json, os, sys
from PIL import Image, ImageDraw
g, out = sys.argv[1], sys.argv[2]; da, n = int(sys.argv[3] if len(sys.argv) > 3 else 0), int(sys.argv[4] if len(sys.argv) > 4 else 60)
J = json.load(open('assets/super/super.json')); S = {}
def sup(k):
    f = J.get(k)
    if not f: return None
    if f[0] not in S: S[f[0]] = Image.open(f'assets/super/s{f[0]}.webp').convert('RGBA')
    return S[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
L = sorted(f[:-4] for f in os.listdir(f'assets/{g}') if f.endswith('.png'))[da:da + n]; C, A = 12, 150; o = Image.new('RGB', (C * 128, -(-len(L) // C) * A), (120, 130, 150)); d = ImageDraw.Draw(o)
for i, k in enumerate(L):
    x, y = i % C * 128, i // C * A; p = f'assets/hd/{g}/{k}.png'; p = p if os.path.exists(p) else f'assets/{g}/{k}.png'
    for j, m in enumerate((Image.open(p).convert('RGBA'), sup(f'{g}/{k}'))):
        if m: m.thumbnail((62, 120)) if j or m.width > 62 else None; o.paste(m, (x + j * 64, y + 135 - m.height), m)
    d.text((x + 2, y + 137), k[:20], fill=(255, 255, 0))
o.save(out); print(len(L), o.size)
