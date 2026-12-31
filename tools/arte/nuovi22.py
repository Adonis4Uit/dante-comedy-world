"""Disegni della 0.1.22: gargoyle che fa finta di niente (g22) e nuotate a 16 bit rifatte (nuo16). python3 tools/arte/nuovi22.py cartella — il foglio 2.5D è s11"""
import json, os, sys
from PIL import Image
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); A = R + '/assets/'; sys.path.insert(0, R + '/tools'); from otto import fai
S = {k: v for k, v in json.load(open(A + 'super/super.json')).items() if v[0] != 11}
def due(k, c):
    c.save(A + 'hd/' + k + '.png', optimize=True); fai(c).save(A + k + '.png', optimize=True)
J = json.load(open(D + '/g22.json')); Image.open(D + '/g22.webp').save(A + 'super/s11.webp', quality=90, method=6)
for k, v in J.items(): S[k] = [11, *v, 0, 0]
im = Image.open(D + '/g22_px.png').convert('RGBA')
for k, (x, y, w, h) in json.load(open(D + '/g22_px.json')).items(): due(k, im.crop((x, y, x + w, y + h)))
im = Image.open(D + '/nuo16.png').convert('RGBA')
for r, w in enumerate(('dante', 'bea', 'virgilio')):
    for i in range(4):
        due(f'{w}/nuota{i}', im.crop((i * 78, r * 62, i * 78 + 76, r * 62 + 60)))
        for p in ([w, 'vnasone'] if w == 'virgilio' else [w]): q = S.get(f'{p}/nuota{i}'); q[6] = round((q[4] - 120) / 2)
json.dump(S, open(A + 'super/super.json', 'w'), separators=(',', ':')); print(len(S))
