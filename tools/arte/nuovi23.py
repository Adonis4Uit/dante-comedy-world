"""Disegni della 0.1.23: statua che bara, gabbiano ladro, il Gran Mimo, giuria, metronomo, virgola gigante. python3 tools/arte/nuovi23.py cartella
Va lanciato dopo titolo22.py: aggiunge in fondo il foglio m23 (pigro)."""
import json, os, sys
from PIL import Image
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); A = R + '/assets/'; sys.path.insert(0, R + '/tools'); from otto import fai
J = json.load(open(D + '/m23.json')); S = {k: v for k, v in json.load(open(A + 'super/super.json')).items() if k not in J}; n = max(v[0] for v in S.values()) + 1
open(A + f'super/s{n}.webp', 'wb').write(open(D + '/m23.webp', 'rb').read())
for k, v in J.items(): S[k] = [n, *v, 0, 0]
im = Image.open(D + '/m23_px.png').convert('RGBA')
for k, (x, y, w, h) in json.load(open(D + '/m23_px.json')).items():
    c = im.crop((x, y, x + w, y + h)); os.makedirs(os.path.dirname(A + 'hd/' + k), exist_ok=True); os.makedirs(os.path.dirname(A + k), exist_ok=True); c.save(A + 'hd/' + k + '.png', optimize=True); fai(c).save(A + k + '.png', optimize=True)
json.dump(S, open(A + 'super/super.json', 'w'), separators=(',', ':')); print(len(S), 'voci, foglio', n)
