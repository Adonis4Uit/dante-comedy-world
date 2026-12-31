"""Schermata iniziale nuova e illustrazioni nitide (0.1.22). python3 tools/arte/titolo22.py cartella
t22.webp + t22.json (figure a 6 punti), t22f.webp (fondo): fogli 12 e 13 della super; 16 e 8 bit ricavati qui. Le illustrazioni il_<cartella>__<nome>.webp diventano fogli da 14 in su, aperti solo quando servono («pigri»)."""
import glob, json, os, sys
import numpy as np
from PIL import Image
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); A = R + '/assets/'; S = {k: v for k, v in json.load(open(A + 'super/super.json')).items() if v[0] < 12 and not k.startswith('otto/')}
def piccolo(im, sz, n):  # riduce, toglie i mezzi toni ai bordi e tiene pochi colori
    a = np.array(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; t = np.array(Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA').resize(sz, Image.LANCZOS)).astype(np.float32); al = t[..., 3:]; t[..., :3] = np.where(al > 0, t[..., :3] * 255 / np.maximum(al, 1), 0); t = t.clip(0, 255).astype('uint8'); m = t[..., 3] > 120
    q = np.array(Image.fromarray(t[..., :3]).quantize(n, method=Image.Quantize.MAXCOVERAGE if n < 36 else Image.Quantize.MEDIANCUT, kmeans=4, dither=Image.Dither.NONE).convert('RGB')); o = np.dstack([q, np.where(m, 255, 0).astype('uint8')])
    from scipy import ndimage as nd
    orlo = m & ~nd.binary_erosion(m, iterations=1); o[orlo] = (np.r_[(0, 0, 0, 255)]); o[~m] = 0; return Image.fromarray(o, 'RGBA')
F = Image.open(D + '/t22.webp').convert('RGBA'); open(A + 'super/s12.webp', 'wb').write(open(D + '/t22.webp', 'rb').read()); os.makedirs(A + 'titolo', exist_ok=True); os.makedirs(A + 'hd/titolo', exist_ok=True)
for n, (x, y, w, h) in json.load(open(D + '/t22.json')).items():
    S[n] = [12, x, y, w, h, 0, 0, 6]; c = F.crop((x, y, x + w, y + h)); piccolo(c, (w // 3, h // 3), 40).save(A + 'hd/' + n + '.png', optimize=True); piccolo(c, (w // 6, h // 6), 34).save(A + n + '.png', optimize=True)
f = Image.open(D + '/t22f.webp').convert('RGB'); open(A + 'super/s13.webp', 'wb').write(open(D + '/t22f.webp', 'rb').read()); S['sfondi/discesa'] = [13, 0, 0, f.width, f.height, 0, 0, f.width / 320]
f.resize((640, 360), Image.LANCZOS).save(A + 'hd/sfondi/discesa.webp', quality=88, method=6); f.resize((320, 180), Image.LANCZOS).quantize(30, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').save(A + 'sfondi/discesa.png', optimize=True)
i = 14
if os.path.exists(D + '/logo22.webp'):  # logo largo su due righe: 144x62 punti
    c = Image.open(D + '/logo22.webp').convert('RGBA'); w, h = 144, round(144 * c.height / c.width); S['titolo/logo'] = [i, 0, 0, c.width, c.height, 0, 0, c.width / w]; open(A + f'super/s{i}.webp', 'wb').write(open(D + '/logo22.webp', 'rb').read()); i += 1
    piccolo(c, (w * 2, h * 2), 60).save(A + 'hd/titolo/logo.png', optimize=True); piccolo(c, (w, h), 30).save(A + 'titolo/logo.png', optimize=True)
P2 = lambda n: Image.open(A + n + '.png').size  # misura in punti del disegno di sempre
for f9 in ('si22', 'tg22'):  # sigla (figure appoggiate in basso e centrate) e primi piani
    if not os.path.exists(D + f'/{f9}.webp'): continue
    open(A + f'super/s{i}.webp', 'wb').write(open(D + f'/{f9}.webp', 'rb').read())
    for n, (x, y, w, h) in json.load(open(D + f'/{f9}.json')).items():
        a, b = P2(n); z = h / b if f9 == 'si22' and h / b > w / a * .8 else w / a; S[n] = [i, x, y, w, h, round((a * z - w) / 2) * -1 if f9 == 'si22' else 0, round(h - b * z), z]
    i += 1
if os.path.exists(D + '/g8.webp'):  # eroi a 8 punti (tools/arte/sandbox/otto.py e otto2.py)
    open(A + f'super/s{i}.webp', 'wb').write(open(D + '/g8.webp', 'rb').read())
    for n, (x, y, w, h, l, t) in json.load(open(D + '/g8.json')).items(): o = S[n]; assert abs(o[3] * 2 - w) < 1 and abs(o[4] * 2 - h) < 1, n; S['otto/' + n] = [i, x, y, w, h, l, t, 8, o[0], o[1], o[2]]
    i += 1
for p in sorted(glob.glob(D + '/il_*.webp')):
    k = os.path.basename(p)[3:-5].replace('__', '/'); im = Image.open(p); open(A + f'super/s{i}.webp', 'wb').write(open(p, 'rb').read()); W = Image.open(A + k + '.png').width; S[k] = [i, 0, 0, im.width, im.height, 0, 0, im.width / W]; i += 1
for p in glob.glob(A + 'super/s*.webp'):
    if int(os.path.basename(p)[1:-5]) >= i: os.remove(p)
json.dump(S, open(A + 'super/super.json', 'w'), separators=(',', ':')); print(len(S), 'voci', i, 'fogli')
