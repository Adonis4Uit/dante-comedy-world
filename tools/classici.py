"""Per ogni disegno a 16 bit che non ha ancora la sua versione a 8 bit, la crea: metà dei punti, pochi colori, niente sfumature."""
import glob, os
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
for f in sorted(glob.glob(A + '/hd/**/*.webp', recursive=True)):
    n = os.path.relpath(f, A + '/hd')[:-5]; d = f'{A}/{n}.png'
    if os.path.exists(d): continue
    im = Image.open(f).convert('RGBA'); w, h = im.width // 2, im.height // 2; p = im.resize((w, h), Image.BOX); a = p.getchannel('A').point(lambda v: 255 if v > 110 else 0); q = p.convert('RGB').quantize(9, method=Image.Quantize.MEDIANCUT, kmeans=2, dither=0).convert('RGBA'); q.putalpha(a); os.makedirs(os.path.dirname(d), exist_ok=True); q.save(d, optimize=True); print(n, w, h)
