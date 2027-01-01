"""Sfondi e copertine a schermo intero per i computer (0.1.31), 1920 punti di larghezza. Riprende da dove era rimasto.
python3 tools/arte/hd/sfondi31.py  -> assets/superhd/b_<cartella>__<nome>.webp (2.5D, da assets/hd) e assets/superhd/c_<foglio>.webp (Rubber hose, da assets/cartone/sf_* e qu_*)"""
import glob, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grande import grande
from PIL import Image
D = 'assets/superhd/'; os.makedirs(D, exist_ok=True); L = []
for d in ('copertine', 'sfondi'):
    for f in sorted(glob.glob(f'assets/hd/{d}/*')): L.append((f, D + 'b_' + d + '__' + os.path.basename(f).rsplit('.', 1)[0] + '.webp', 3))
for f in sorted(glob.glob('assets/cartone/sf_*.webp') + glob.glob('assets/cartone/qu_*.webp')): L.append((f, D + 'c_' + os.path.basename(f), 1.5))
for f, o, k in L:
    if os.path.exists(o): continue
    im = Image.open(f); im = im.convert('RGBA'); im = im if im.getchannel('A').getextrema()[0] < 250 else im.convert('RGB')
    if im.width * im.height < 5000: continue
    r = grande(im, k); r.save(o, quality=78, method=6, **({'alpha_quality': 88} if r.mode == 'RGBA' else {})); print(os.path.basename(o), r.size, os.path.getsize(o) // 1024, 'KB', flush=True)
