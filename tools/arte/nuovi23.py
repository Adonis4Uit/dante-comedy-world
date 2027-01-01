"""Disegni della 0.1.23: foglio m23 (statua che bara, gabbiano ladro, Gran Mimo, giuria, metronomo, virgola gigante) e foglio m23c (prodotti delle pubblicità finte, gancio e popcorn del sipario).
python3 tools/arte/nuovi23.py cartella      prende i fogli che trova nella cartella e li aggiunge in fondo (pigri). Va lanciato dopo titolo22.py.
Dalla 0.1.29 anche m29 (zia di Dante, ciambella, scarpe, ombra) e m29b (la scala mobile): in otto bit e sedici bit li fa picc() di tools/arte/sandbox/zia29.py."""
import json, os, sys
from PIL import Image
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); A = R + '/assets/'; sys.path.insert(0, R + '/tools'); from otto import fai
# La statua che bara si chiama «bara»: «statua» è già la statua dell'angelo (0.1.3), che resta.
CAMBIA = lambda k: k.replace('nemici/statua', 'nemici/bara')
for F in ('m23', 'm23c', 'm29', 'm29b'):
    if not os.path.exists(f'{D}/{F}.json'): continue
    J = {CAMBIA(k): v for k, v in json.load(open(f'{D}/{F}.json')).items()}; S = {k: v for k, v in json.load(open(A + 'super/super.json')).items() if k not in J}; n = max(v[0] for v in S.values()) + 1
    open(A + f'super/s{n}.webp', 'wb').write(open(f'{D}/{F}.webp', 'rb').read())
    for k, v in J.items(): S[k] = [n, *v, 0, 0]
    im = Image.open(f'{D}/{F}_px.png').convert('RGBA')
    for k, (x, y, w, h) in {CAMBIA(q): v for q, v in json.load(open(f'{D}/{F}_px.json')).items()}.items():
        c = im.crop((x, y, x + w, y + h)); W2, H2 = w + w % 2, h + h % 2  # le misure devono essere pari: a 8 bit sono la metà
        if (W2, H2) != (w, h): q = Image.new('RGBA', (W2, H2)); q.paste(c, (0, 0 if h < 12 else H2 - h)); c = q
        os.makedirs(os.path.dirname(A + 'hd/' + k), exist_ok=True); os.makedirs(os.path.dirname(A + k), exist_ok=True); c.save(A + 'hd/' + k + '.png', optimize=True); fai(c).save(A + k + '.png', optimize=True)
    json.dump(S, open(A + 'super/super.json', 'w'), separators=(',', ':')); print(F, len(S), 'voci, foglio', n)
