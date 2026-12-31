"""Virgilio in 2.5D (0.1.22). python3 tools/arte/virgn.py cartella_nuovo cartella_nasone
Nuovo (naso dei ritratti) = virgilio/…, foglio 10; nasone gigante = vnasone/…, foglio 9; quello di prima = vprima/…. Nel gioco si sceglie da OPZIONI › NASO DI VIRGILIO."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); A = R + '/assets/'; S = json.load(open(A + 'super/super.json')); anc = json.load(open(A + 'ancore.json'))
for n in [k for k in S if k.startswith('virgilio/')]: S.setdefault('vprima' + n[8:], S[n])
for D, f, N, pre in ((sys.argv[2], 'vn', 9, 'vnasone'), (sys.argv[1], 'vo', 10, 'virgilio')):
    J = json.load(open(f'{D}/{f}.json')); a = np.array(Image.open(f'{D}/{f}.webp').convert('RGBA'))
    for n, (x, y, w, h, l, t) in J.items():
        if 'nuota' in n: q = a[y:y + h, x:x + w]; q[~nd.binary_dilation(nd.binary_opening(q[..., 3] > 215, iterations=1), iterations=2)] = 0  # via gli aloni d'acqua
        if l == 'a': l = round((t - anc[n]) * 4); t = h - Image.open(A + 'hd/' + n + '.png').height * 2
        S[pre + n[8:]] = [N, x, y, w, h, l, t]
    Image.fromarray(a).save(A + f'super/s{N}.webp', quality=90, method=6, alpha_quality=90)
json.dump(S, open(A + 'super/super.json', 'w'), separators=(',', ':')); print(len(S), 'voci')
