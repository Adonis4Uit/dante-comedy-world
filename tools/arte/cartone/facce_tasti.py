# Sui tasti le facce dei quattro sono quelle vere dei ritratti, non ridisegnate (Adonis, 0.1.30). uso: python3 tools/arte/cartone/facce_tasti.py foglio_tasti.webp misure.json   → assets/tasti/d_cartone.webp e misure.json
import json, sys
from PIL import Image
J = json.load(open('assets/cartone/cartone.json')); F = J['fogli']; f = J['f']; O = Image.open(sys.argv[1]).convert('RGBA'); M = json.load(open(sys.argv[2])); N = json.load(open('assets/tasti/nomi.json'))
for n, k in (('v_dante', 'ritratti/dante0'), ('v_bea', 'ritratti/bea0'), ('v_virgilio', 'ritratti/virgilio6'), ('v_gemma', 'ritratti/gemma6')):
    q = f[k]; a = Image.open(f'assets/cartone/{F[q[0]]}.webp').convert('RGBA').crop((q[1], q[2], q[1] + q[3], q[2] + q[4])); a = a.crop(a.getbbox()); z = 156 / max(a.size); a = a.resize((round(a.width * z), round(a.height * z)), Image.LANCZOS); i = N.index(n); X, Y = i % 8 * 160, i // 8 * 160
    O.paste((0, 0, 0, 0), (X, Y, X + 160, Y + 160)); x, y = (160 - a.width) // 2, (160 - a.height) // 2; O.paste(a, (X + x, Y + y)); M[i] = [x, y, a.width, a.height]
O.save('assets/tasti/d_cartone.webp', quality=80, method=6, alpha_quality=90); D = json.load(open('assets/tasti/misure.json')); D['cartone'] = M; json.dump(D, open('assets/tasti/misure.json', 'w'), separators=(',', ':')); O.crop((0, 0, 1280, 640)).convert('RGB').save('/tmp/v30/facce.jpg')
