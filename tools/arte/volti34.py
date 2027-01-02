"""I ritratti di Dante senza cappuccio (0.1.33), per la barra e i dialoghi: «senza/volto0…11», uguali a «ritratti/dante0…11» ma coi capelli. python3 tools/arte/volti34.py CARTELLA
Nella cartella: r30, r25 e r16 (.webp e j.webp con le posizioni). Si può rilanciare. Dopo: sedici31.py, superhd.py, super.py, cartone.py, build.py."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); A = R + '/assets/'; sys.path.insert(0, R + '/tools'); from otto import fai
def foglio(g): return Image.open(f'{D}/{g}.webp').convert('RGBA'), {int(k): v for k, v in json.load(open(f'{D}/{g}j.webp')).items()}
def senza_viola(im):
    a = np.array(im).astype(int); v = (np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > 3) & (a[..., :3].max(-1) < 190); a[..., 2] = np.where(v, a[..., 1], a[..., 2]); a[..., 0] = np.where(v, np.minimum(a[..., 0], a[..., 1] + 42), a[..., 0]); return Image.fromarray(a.astype(np.uint8))
# 16 bit: la faccia resta quella di sempre, punto per punto; cambiano solo cappuccio, alloro e lembo bianco
PAL = [(0, 0, 0), (252, 252, 252), (248, 184, 136), (216, 40, 0), (124, 64, 0), (76, 40, 8), (24, 24, 104)]; P = np.array(PAL, float); S, J = foglio('r16'); CAP = (0, 0, 0), (24, 24, 104)
ug = lambda a, *c: np.any([(np.abs(a[..., :3].astype(int) - np.array(q)).sum(-1) < 24) for q in c], 0)
for i, (x, y, w, h) in J.items():
    n = np.array(S.crop((x, y, x + w, y + h)))[..., :3].astype(float); n = P[(((n[:, :, None] - P) ** 2) * np.array([1, 1.25, .8])).sum(-1).argmin(-1)].astype(np.uint8); o = np.array(Image.open(f'{A}hd/ritratti/dante{i}.png').convert('RGBA'))
    yy, xx = np.mgrid[0:h, 0:w]; verde = ug(o, (0, 168, 0), (0, 88, 0)); rosso = ug(o, (216, 40, 0), (136, 20, 0)); bruno = ug(n, (124, 64, 0), (76, 40, 8)); bianco = ug(o, (252, 252, 252))
    testa = nd.binary_dilation(bruno, iterations=2) & (yy < 50); orecchio = nd.binary_dilation(ug(n, (248, 184, 136)) & (xx > 38) & (yy > 24) & (yy < 50), iterations=1); alto = (yy < 22) | ((xx > 34) & (yy < 44))
    usa = (verde | testa | orecchio | (rosso & (yy < 44) & ~ug(n, (216, 40, 0))) | (alto & (ug(o, *CAP) | bianco) & ~ug(n, (252, 252, 252)))); usa &= ~((xx < 30) & (yy > 24)) & ~((xx < 13) & (yy > 8)); usa |= (verde | (rosso & (xx > 20))) & (yy < 30)
    tenere = ug(o, (248, 184, 136)) & ug(n, (248, 184, 136)); usa &= ~tenere; r = o.copy(); r[usa, :3] = n[usa]; r = Image.fromarray(r); r.save(f'{A}hd/senza/volto{i}.png', optimize=True)
    p = np.array(fai(r)); v = np.array(Image.open(f'{A}ritratti/dante{i}.png').convert('RGBA')); d = (np.array(r) != o).any(-1).reshape(h // 2, 2, w // 2, 2).any((1, 3)); v[d] = p[d]; Image.fromarray(v).save(f'{A}senza/volto{i}.png', optimize=True)
anc = json.load(open(A + 'ancore.json')); anc.update({f'senza/volto{i}': anc[f'ritratti/dante{i}'] for i in J if f'ritratti/dante{i}' in anc}); json.dump(anc, open(A + 'ancore.json', 'w'), indent=0)
# 2.5D
S, J = foglio('r25'); K = json.load(open(A + 'super/super.json')); q = K.get('senza/volto0'); n = q[0] if q else max(v[0] for v in K.values() if isinstance(v, list)) + 1; senza_viola(S).save(f'{A}super/s{n}.webp', quality=92, method=6)
for i, (x, y, w, h) in J.items(): o = K[f'ritratti/dante{i}']; assert (w, h) == (o[3], o[4]), (i, w, h, o); K[f'senza/volto{i}'] = [n, x, y, w, h, o[5], o[6]]
json.dump(K, open(A + 'super/super.json', 'w'), separators=(',', ':'))
# Rubber hose
S, J = foglio('r30'); C = json.load(open(A + 'cartone/cartone.json')); S = senza_viola(S)
if 'volti34' not in C['fogli']: C['fogli'].append('volti34')
k = C['fogli'].index('volti34'); S.save(A + 'superhd/c_volti34.webp', quality=92, method=6); S.resize((S.width // 2, S.height // 2), Image.LANCZOS).save(A + 'cartone/volti34.webp', quality=92, method=6)
for i, (x, y, w, h) in J.items(): o = C['f'][f'ritratti/dante{i}']; assert (w, h) == (o[3] * 2, o[4] * 2), (i, w, h, o); C['f'][f'senza/volto{i}'] = [k, x // 2, y // 2, *o[3:]]
json.dump(C, open(A + 'cartone/cartone.json', 'w'), separators=(',', ':')); print('fatto: foglio 2.5D', n, 'cartone', k)
