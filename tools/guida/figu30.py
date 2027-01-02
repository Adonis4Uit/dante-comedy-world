"""Boss e divi che esistono solo in Rubber hose, tagliati dai loro fogli: python3 tools/guida/figu30.py CARTELLA (quella di figurine.mjs). Aggiorna figurine.json."""
import json, os, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); O = sys.argv[1] if len(sys.argv) > 1 else '/tmp/figurine'; J = json.load(open(R + '/assets/cartone/cartone.json')); F = json.load(open(O + '/figurine.json')); A = {}
for k, m in J['f'].items():
    if not k.startswith('cart/'): continue
    s = J['fogli'][m[0]]; A[s] = A.get(s) or Image.open(f'{R}/assets/cartone/{s}.webp').convert('RGBA'); i = A[s].crop((m[1], m[2], m[1] + m[3], m[2] + m[4])); z = m[7] if len(m) > 7 else 4; i.save(f'{O}/30/{k.replace("/", "-")}.png'); F[k] = {'m': [round(m[3] / z), round(m[4] / z)], 'g': {'30': [round(m[3] / z, 2), round(m[4] / z, 2), 0, 0]}}
json.dump(F, open(O + '/figurine.json', 'w')); print(sum(k.startswith('cart/') for k in F), 'pezzi solo Rubber hose')
