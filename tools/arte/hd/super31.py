"""I fogli del 2.5D a otto punti per punto, per i computer (0.1.31). python3 tools/arte/hd/super31.py [fogli…]  -> assets/superhd/h<n>.webp. Riprende da dove era rimasto."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grande import grande
from PIL import Image
S, D = 'assets/super/', 'assets/superhd/'; os.makedirs(D, exist_ok=True); J = json.load(open(S + 'super.json'))
if len(sys.argv) < 2:   # gli eroi: quelli della Rubber hose (servono anche sul telefono, per il gigante) e il foglio fine del 2.5D
    for f, o, k in ((S.replace('super', 'cartone') + 'eroi.webp', D + 'c_eroi.webp', 2), (S + 's17.webp', D + 'h17.webp', 1.9)):
        if not os.path.exists(o): r = grande(Image.open(f).convert('RGBA'), k); r.save(o, quality=84, method=6, alpha_quality=92); print(o, r.size, os.path.getsize(o) // 1024, 'KB', flush=True)
for n in map(int, sys.argv[1:]) if len(sys.argv) > 1 else [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 22, 23, 24, 25, 26, 27, 28, 29, 30, 18, 19, 20, 21]:
    f = f'{D}h{n}.webp'
    if os.path.exists(f) and len(sys.argv) < 2: continue
    im = Image.open(f'{S}s{n}.webp').convert('RGBA')
    for k, v in J.items():   # gli eroi hanno già il loro foglio fine (otto/…)
        if v[0] == n and 'otto/' + k in J: im.paste((0, 0, 0, 0), (v[1], v[2], v[1] + v[3], v[2] + v[4]))
    r = grande(im, 2); r.save(f, quality=82, method=6, alpha_quality=90); print(n, r.size, os.path.getsize(f) // 1024, 'KB', flush=True)
