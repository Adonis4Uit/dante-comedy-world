"""Le icone dell'app (0.1.26). Ogni icona è un quadrato 1024 in assets/appicone/ID.webp; l'elenco è in assets/appicone/icone.json: [[id, nome], …], la prima è quella di serie.
python3 tools/icone.py   scrive: ingressi nel manifesto Android e i loro disegni, desktop/icona.png, .ico, icona-ID.png, le miniature per la pagina di scelta (assets/pelle/ic26_ID.webp).
Su Android la maschera mostra solo il centro: il disegno si rimpicciolisce all'84% e attorno si allunga il suo bordo, sfocato."""
import json, os, re, glob
from PIL import Image, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = R + '/assets/appicone'; L = json.load(open(A + '/icone.json')); RES = R + '/android/app/src/main/res'
def apri(k): return Image.open(f'{A}/{k}.webp').convert('RGB').resize((1024, 1024), Image.LANCZOS)
def adatta(im, n=432, k=.84):
    f = im.resize((n, n), Image.LANCZOS).filter(ImageFilter.GaussianBlur(14)); m = round(n * k); g = im.resize((m, m), Image.LANCZOS); o = (n - m) // 2
    bordo = Image.new('L', (m, m), 255); s = 10; q = Image.new('L', (m, m), 0); q.paste(255, (s, s, m - s, m - s)); q = q.filter(ImageFilter.GaussianBlur(5)); f.paste(g, (o, o), q); return f
def tonda(im, n, r=.22):
    z = 4; from PIL import ImageDraw; m = Image.new('L', (n * z, n * z), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, n * z - 1, n * z - 1), r * n * z, fill=255); o = im.resize((n, n), Image.LANCZOS).convert('RGBA'); o.putalpha(m.resize((n, n), Image.LANCZOS)); return o
for f in glob.glob(RES + '/drawable-nodpi/icona26_*') + glob.glob(RES + '/mipmap-*/ic26_*') + glob.glob(R + '/desktop/icona-*.png') + glob.glob(R + '/assets/pelle/ic26_*'): os.remove(f)
ALIAS = []
def alias(nome, ic, acceso): ALIAS.append(f'''        <activity-alias android:name=".{nome}" android:targetActivity=".Gioco" android:icon="@mipmap/{ic}" android:roundIcon="@mipmap/{ic}" android:label="${{nomeApp}}" android:enabled="{str(acceso).lower()}" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity-alias>''')
for i, (k, n) in enumerate(L):
    im = apri(k); tonda(im, 128).save(f'{R}/assets/pelle/ic26_{k}.webp', quality=82, method=6); tonda(im, 256).save(f'{R}/desktop/icona-{k}.png', optimize=True)
    if k == 'prima':  # quella della 0.1.25: i suoi file ci sono già
        alias('Icona_prima', 'ic_launcher', False); continue
    adatta(im).save(f'{RES}/drawable-nodpi/icona26_{k}.webp', quality=86, method=6); open(f'{RES}/mipmap-anydpi-v26/ic26_{k}.xml', 'w').write(f'<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@drawable/icona26_{k}" />\n    <foreground android:drawable="@android:color/transparent" />\n</adaptive-icon>\n')
    os.makedirs(RES + '/mipmap-xxhdpi', exist_ok=True); tonda(im, 144).save(f'{RES}/mipmap-xxhdpi/ic26_{k}.webp', quality=86)
    if not i: alias('MainActivity', f'ic26_{k}', True)
    else: alias('Icona_' + k, f'ic26_{k}', False)
m = R + '/android/app/src/main/AndroidManifest.xml'; s = open(m).read(); s = re.sub(r'(<!-- icone:[^\n]*-->\n).*?(        <!-- fine icone -->)', lambda q: q[1] + '\n'.join(ALIAS) + '\n' + q[2], s, flags=re.S); s = re.sub(r'(<application\s+android:label="[^"]*"\s+android:icon=")[^"]*"', lambda q: q[1] + '@mipmap/ic26_' + L[0][0] + '"', s); open(m, 'w').write(s)
p = apri(L[0][0]); tonda(p, 512).save(R + '/desktop/icona.png', optimize=True); tonda(p, 256).save(R + '/desktop/icona.ico', sizes=[(q, q) for q in (16, 24, 32, 48, 64, 128, 256)])
js = R + '/src/icone_elenco.js'; open(js, 'w').write('// Generato da tools/icone.py: non modificare a mano.\nexport const ICONE26 = ' + json.dumps(L, ensure_ascii=False).replace('"', "'") + ';\n'); print(len(L), 'icone,', sum(os.path.getsize(f) for f in glob.glob(RES + '/drawable-nodpi/icona26_*')) // 1024, 'KB nell\'app')
