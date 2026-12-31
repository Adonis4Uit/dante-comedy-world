"""Chiude il gioco in 3D: i sorgenti di tre/ in museo/tre.html, terre, cieli e ritratti in museo/tre-dati.js. Uso: python3 tools/tre.py [cartella] [--avanti: anche la versione Advance, avanti.html e avanti-dati.js]"""
import base64, glob, json, os, re, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); T = R + '/tre/'
AV = '--avanti' in sys.argv; arg = [a for a in sys.argv[1:] if a[0] != '-']; OUT = arg[0] if arg else R + '/museo'; NOME = 'avanti' if AV else 'tre'
ORDINE = ['base', 'scultore', 'forme', 'resa'] + ['avanti'] * AV + ['figure', 'arredi', 'comandi', 'mondo', 'ui', 'eroi', 'mostri', 'gioco', 'abitanti', 'selva', 'acheronte', 'vento', 'corsa', 'titolo'] + ['vetrina'] * AV + ['scalata', 'piazza', 'casa', 'foto', 'logo', 'apertura', 'main']
def pulito(s): s = re.sub(r"^import .*?;\s*$", '', s, flags=re.M | re.S); return re.sub(r'\bexport (?=const |let |function|class |async )', '', s)
js, visti = [], {}
for m in ORDINE + ['audio']:
    p = R + '/src/audio.js' if m == 'audio' else f'{T}{m}.js'
    if not os.path.exists(p): continue
    s = pulito(open(p).read())
    if m == 'audio': js.insert(0, '// ==== audio.js (lo stesso del gioco) ====\nconst Suono = (() => {\n' + s + '\nreturn { initAudio, setMute, setVol, play, sfx, SONGS, SFX_NAMES, orchestra, nota, tono, tempo };\n})();'); continue
    for n in re.findall(r'^(?:async )?(?:function\*?|class) (\w+)', s, flags=re.M) + [n for r in re.findall(r'^(?:const|let) ((?:.*?))(?:;|$)', s, flags=re.M) for n in re.findall(r'^(\w+)', r)]:
        if n in visti and visti[n] != m: print(f'nome doppio: {n} in {visti[n]} e {m}')
        visti[n] = m
    js.append(f'// ==== {m}.js ====\n' + s)
ver = re.search(r"VERSIONE = '([0-9.]+)'", open(R + '/src/core.js').read()).group(1)
# L'alfabeto a otto punti del gioco, riga per riga.
f = Image.open(R + '/assets/ui/font.png').convert('RGBA'); ORD = re.search(r'FONT_ORDER = "(.*)";', open(R + '/src/core.js').read()).group(1).replace('\\"', '"')
alfa = {c: [sum((f.getpixel(((k % 16) * 8 + x, (k >> 4) * 8 + y))[3] > 127) << (7 - x) for x in range(8)) for y in range(8)] for k, c in enumerate(ORD)}
h = open(T + 'pagina.html').read(); css = open(T + 'stile.css').read(); woff = re.search(r'base64,([A-Za-z0-9+/=]+)\) format\("woff"\)', open(R + '/sito/pagine/presentazione.html').read())
if woff: css = '@font-face{font-family:D8;src:url(data:font/woff;base64,' + woff.group(1) + ') format("woff")}\n' + css
corpo = '(() => {\n"use strict";\nconst VERSIONE = "' + ver + '", ALFABETO8 = ' + json.dumps(alfa, separators=(',', ':'), ensure_ascii=False) + ';\n' + '\n'.join(js) + '\n})();'
if AV: h = h.replace('<script src="tre-dati.js"></script>', '<script src="tre-dati.js"></script><script src="avanti-dati.js"></script>')
open(OUT + f'/{NOME}.html', 'w').write(h.replace('/*STILE*/', css).replace('/*GIOCO*/', corpo))
b = lambda p, t='webp': f'data:image/{t};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
dati = {'t': {os.path.basename(p)[2:-5]: b(p) for p in sorted(glob.glob(T + 'dati/t_*.webp'))}, 'c': {os.path.basename(p)[2:-5]: b(p) for p in sorted(glob.glob(T + 'dati/c_*.webp'))}, 'r': {os.path.basename(p)[2:-5]: b(p) for p in sorted(glob.glob(T + 'dati/r_*.webp'))}, 'i': {os.path.basename(p)[2:-5]: b(p) for p in sorted(glob.glob(T + 'dati/i_*.webp'))}}
open(OUT + '/tre-dati.js', 'w').write('window.DCW3=' + json.dumps(dati, separators=(',', ':')) + ';\n')
if AV:
    m = {}
    for p in sorted(glob.glob(T + 'avanti/*.binz')): k = os.path.basename(p)[:-5]; m[re.sub(r'\d.*', '', k)] = {'bin': base64.b64encode(open(p, 'rb').read()).decode(), **{q: b(T + f'avanti/{k}_{q}.webp') for q in ('col', 'nor', 'orm')}}
    open(OUT + '/avanti-dati.js', 'w').write('window.DCW3A=' + json.dumps({'m': m}, separators=(',', ':')) + ';\n')
for f in (NOME + '.html', 'tre-dati.js') + ('avanti-dati.js',) * AV: print(f, os.path.getsize(OUT + '/' + f) // 1024, 'KB', end=' · ')
print()
