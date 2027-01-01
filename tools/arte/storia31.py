"""I quadri della storia in 2.5D: un foglio pigro per quadro in assets/super. python3 tools/arte/storia31.py CARTELLA  (s1.webp … s6.webp, 1280x720; p2.webp = quadro 2 a 16 bit, 640x360)"""
import json, os, shutil, sys
from PIL import Image
D = sys.argv[1]; A = 'assets/super/'; S = json.load(open(A + 'super.json')); N = max(int(f[1:-5]) for f in os.listdir(A) if f.endswith('.webp')) + 1
for n in range(1, 7):
    k = f'sfondi/fumetto{n}'; f = S[k][0] if k in S else N; N += f == N; shutil.copy(f'{D}/s{n}.webp', f'{A}s{f}.webp'); S[k] = [f, 0, 0, 1280, 720, 0, 0, 4.0]
json.dump(S, open(A + 'super.json', 'w'), separators=(',', ':')); print({k: v[0] for k, v in S.items() if 'fumetto' in k})
if os.path.exists(D + '/p2.webp'):
    im = Image.open(D + '/p2.webp').convert('RGB'); im.save('assets/hd/sfondi/fumetto2.webp', quality=90, method=6); im.resize((320, 180), Image.LANCZOS).quantize(20, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE).convert('RGBA').save('assets/sfondi/fumetto2.png', optimize=True)
