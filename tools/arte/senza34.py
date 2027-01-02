"""Dante senza cappuccio né alloro (0.1.33): è lo stesso Dante di ogni grafica, posa per posa, con sotto i capelli in disordine. python3 tools/arte/senza34.py CARTELLA
Nella cartella ci sono i fogli fatti da tools/arte/cartone/eroe30/senza.py (Rubber hose e 2.5D) e pix.py (16 bit). Si può rilanciare: rimette a posto le sue voci. Dopo: sedici31.py, superhd.py, super.py, cartone.py, build.py."""
import json, os, sys
import numpy as np
from PIL import Image
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); A = R + '/assets/'; sys.path.insert(0, R + '/tools'); from otto import fai
apri = lambda f: Image.open(f'{D}/{f}').convert('RGBA'); leggi = lambda f: json.load(open(f'{D}/{f}.json'))
# 16 bit, e da lì gli 8: la faccia e il corpo restano i pixel di sempre, cambiano solo quelli della testa
S = apri('px.webp'); os.makedirs(A + 'hd/senza', exist_ok=True); os.makedirs(A + 'senza', exist_ok=True); anc = json.load(open(A + 'ancore.json'))
for n, (x, y, w, h) in leggi('px').items():
    c = S.crop((x, y, x + w, y + h)); o = Image.open(f'{A}hd/dante/{n}.png').convert('RGBA'); assert c.size == o.size, (n, c.size, o.size); a, b = np.array(c), np.array(o); b[b[..., 3] == 0] = 0; a[a[..., 3] == 0] = 0
    c = Image.fromarray(a); c.save(f'{A}hd/senza/{n}.png', optimize=True); p = np.array(fai(c)); v = np.array(Image.open(f'{A}dante/{n}.png').convert('RGBA')); d = (a != b).any(-1); d = d.reshape(h // 2, 2, w // 2, 2).any((1, 3)); v[d] = p[d]; v[v[..., 3] == 0] = 0
    Image.fromarray(v).save(f'{A}senza/{n}.png', optimize=True)
    if 'dante/' + n in anc: anc['senza/' + n] = anc['dante/' + n]
json.dump(anc, open(A + 'ancore.json', 'w'), indent=0)
# 2.5D: un foglio a 4 punti e uno a 8 per i computer
J = json.load(open(A + 'super/super.json')); vecchi = {v[0] for k, v in J.items() if 'senza/' in k and 'volto' not in k}; J = {k: v for k, v in J.items() if not ('senza/' in k and 'volto' not in k)}; n4 = min(vecchi) if vecchi else max(v[0] for v in J.values()) + 1; n8 = n4 + 1
for a, n in (('s4', n4), ('s8', n8)): open(f'{A}super/s{n}.webp', 'wb').write(open(f'{D}/{a}.webp', 'rb').read())
for k, (x, y, w, h, dx, dy) in leggi('s').items():
    o = J[k]; l, t = round(o[5] - dx), round(o[6] - dy); q = 'senza/' + k.split('/')[1]; J[q] = [n4, x // 2, y // 2, w // 2, h // 2, l, t]; J['otto/' + q] = [n8, x, y, w, h, l * 2, t * 2, 8, n4, x // 2, y // 2]
json.dump(J, open(A + 'super/super.json', 'w'), separators=(',', ':'))
# Rubber hose
C = json.load(open(A + 'cartone/cartone.json')); 
if 'senza' not in C['fogli']: C['fogli'].append('senza')
i = C['fogli'].index('senza'); Image.open(f'{D}/senza.webp').save(A + 'cartone/senza.webp', quality=92, method=6) if 0 else open(A + 'cartone/senza.webp', 'wb').write(open(f'{D}/senza.webp', 'rb').read()); open(A + 'superhd/c_senza.webp', 'wb').write(open(f'{D}/c_senza.webp', 'rb').read())
for k, v in leggi('c').items(): C['f'][k] = [i, *[int(q) for q in v]]
# la posa che nuota soffiando la bolla: col cappuccio le mancava il naso
if os.path.exists(D + '/nuota3.webp'):
    iv = C['fogli'].index('virgilio31'); w, h, l, t = leggi('nuota3'); g = apri('nuota3.webp'); B = Image.open(A + 'superhd/c_virgilio31.webp').convert('RGBA'); H0 = C['f']['dante/nuota3'][2] * 2 if C['f']['dante/nuota3'][0] == iv else B.height + 4
    H0 += H0 % 4; N = Image.new('RGBA', (B.width, H0 + h)); N.paste(B.crop((0, 0, B.width, min(B.height, H0 - 2))), (0, 0)); N.paste(g, (0, H0)); N.save(A + 'superhd/c_virgilio31.webp', quality=92, method=6); N.resize((N.width // 2, N.height // 2), Image.LANCZOS).save(A + 'cartone/virgilio31.webp', quality=92, method=6)
    C['f']['dante/nuota3'] = [iv, 0, H0 // 2, w // 2, h // 2, l, t, 5]
json.dump(C, open(A + 'cartone/cartone.json', 'w'), separators=(',', ':')); print('fatto: fogli 2.5D', n4, n8, 'cartone', i, len(leggi('c')))
