"""Impacchetta assets/ in un solo foglio, genera src/atlas.js e index.html (un file unico, senza dipendenze)."""
import base64, glob, io, json, os, re, subprocess
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = os.path.join(R, 'assets')
anc = json.load(open(A + '/ancore.json'))
files = [f for f in glob.glob(A + '/**/*.png', recursive=True) if not os.path.basename(f).startswith('_') and os.sep + 'pelle' + os.sep not in f and os.sep + 'hd' + os.sep not in f and os.sep + 'luci16' + os.sep not in f]
items = [(os.path.relpath(f, A)[:-4].replace(os.sep, '/'), Image.open(f).convert('RGBA')) for f in files]
items.sort(key=lambda t: (-t[1].height, -t[1].width, t[0]))
W = 1024; x = y = h = 0; pos = {}
for n, im in items:
    if x + im.width > W: x = 0; y += h + 1; h = 0
    pos[n] = (x, y); x += im.width + 1; h = max(h, im.height)
sheet = Image.new('RGBA', (W, y + h), (0, 0, 0, 0)); frames = {}
for n, im in items:
    sheet.paste(im, pos[n]); key = n.split('/')[-1] if n.split('/')[0] in ('ui', 'fx', 'tiles') else n
    f = [*pos[n], im.width, im.height]
    if n in anc: f.append(anc[n])
    frames[key] = f
cols = sheet.getcolors(1 << 20); 
b = io.BytesIO()
if len(cols) < 256:
    pal = [c for _, c in cols]; pal.sort(key=lambda c: c[3]); ix = {c: i for i, c in enumerate(pal)}
    p = Image.new('P', sheet.size); p.putdata([ix[c] for c in (sheet.get_flattened_data() if hasattr(sheet, 'get_flattened_data') else sheet.getdata())])
    p.putpalette(sum([list(c[:3]) for c in pal], [])); p.save(b, 'PNG', optimize=True, transparency=bytes([c[3] for c in pal]))
else: sheet.save(b, 'PNG', optimize=True)
open(A + '/_foglio_completo.png', 'wb').write(b.getvalue())
src = 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
# Le luci dei 16 bit veri (0.1.31): stessa pianta del foglio a 8 bit, un numero per pixel (tools/arte/sedici31.py).
luci = Image.new('L', sheet.size, 0); senza = []
for n, im in items:
    f = f"{A}/luci16/{n.replace('/', '__')}.png"; q = Image.open(f).convert('L') if os.path.exists(f) else None
    if q and q.size == im.size: luci.paste(q, pos[n])
    else: senza.append(n)
b2 = io.BytesIO(); pl = Image.new('P', luci.size); pl.putdata([v // 30 for v in luci.tobytes()]); pl.putpalette(sum([[v * 30] * 3 for v in range(8)], [])); pl.save(b2, 'PNG', optimize=True, bits=4); luci_src = 'data:image/png;base64,' + base64.b64encode(b2.getvalue()).decode(); print('luci a 16 bit', len(b2.getvalue()) // 1024, 'KB', ('mancano ' + str(senza[:8]) + ' (python3 tools/arte/sedici31.py)') if senza else '')
# Fogli a doppia definizione (assets/hd/…): stesso nome, esattamente il doppio dei punti. Al massimo 2048x4096 l'uno.
hdf, hdsrc = {}, []; L = [(n, Image.open(f'{A}/hd/{n}.png').convert('RGBA')) for n, im in items if os.path.exists(f'{A}/hd/{n}.png')]
for n, im in L: assert im.size == tuple(2 * v for v in dict(items)[n].size), ('misura HD sbagliata', n, im.size, dict(items)[n].size)
def png(sheet):
    cols = sheet.getcolors(1 << 20); b = io.BytesIO()
    if len(cols) <= 256:
        pal = sorted((c for _, c in cols), key=lambda c: c[3]); ix = {c: i for i, c in enumerate(pal)}; p = Image.new('P', sheet.size); p.putdata([ix[c] for c in (sheet.get_flattened_data() if hasattr(sheet, 'get_flattened_data') else sheet.getdata())])
        p.putpalette(sum([list(c[:3]) for c in pal], [])); p.save(b, 'PNG', optimize=True, transparency=bytes([c[3] for c in pal]))
    else: sheet.save(b, 'PNG', optimize=True)
    return b.getvalue()
def foglioHD(gr):
    X = Y = H2 = 0; P = {}
    for n, im in gr:
        if X + im.width > 2048: X = 0; Y += H2 + 1; H2 = 0
        P[n] = (X, Y); X += im.width + 1; H2 = max(H2, im.height)
    s2 = Image.new('RGBA', (2048, Y + H2), (0, 0, 0, 0))
    for n, im in gr: s2.paste(im, P[n]); hdf[n.split('/')[-1] if n.split('/')[0] in ('ui', 'fx', 'tiles') else n] = [len(hdsrc), *P[n]]
    global lucig_src
    if len(hdsrc) == 0:   # le luci grandi, per le ombre dipinte dei 16 bit: stessa pianta del primo foglio grande
        lg = Image.new('L', s2.size, 0)
        for n, im in gr:
            f = f"{A}/luci16/2x/{n.replace('/', '__')}.png"
            if os.path.exists(f): lg.paste(Image.open(f).convert('L'), P[n])
        bb = io.BytesIO(); pp = Image.new('P', lg.size); pp.putdata([v // 30 for v in lg.tobytes()]); pp.putpalette(sum([[v * 30] * 3 for v in range(8)], [])); pp.save(bb, 'PNG', optimize=True, bits=4); lucig_src = 'data:image/png;base64,' + base64.b64encode(bb.getvalue()).decode(); print('luci grandi', len(bb.getvalue()) // 1024, 'KB')
    v = png(s2); hdsrc.append('data:image/png;base64,' + base64.b64encode(v).decode()); print('HD', s2.size, len(gr), 'fotogrammi', len(v) // 1024, 'KB')
foglioHD([t for t in L if not t[0].startswith('sfondi/') and os.path.exists(f'{A}/hd/{t[0]}.png')])
# Gli sfondi dipinti restano separati, uno per immagine: 640x360, WebP.
n0 = len(hdsrc)
for f in sorted(glob.glob(A + '/hd/sfondi/*.png')) + sorted(glob.glob(A + '/hd/**/*.webp', recursive=True)):
    n = os.path.relpath(f, A + '/hd').replace(os.sep, '/').rsplit('.', 1)[0]; im = Image.open(f)
    if n not in dict(items): continue
    assert im.size == tuple(2 * v for v in dict(items)[n].size), ('misura sfondo', n, im.size)
    hdf[n] = [len(hdsrc), 0, 0]; hdsrc.append(f"data:image/{'webp' if f.endswith('webp') else 'png'};base64," + base64.b64encode(open(f, 'rb').read()).decode())
print('sfondi dipinti', len(hdsrc) - n0, sum(len(v) for v in hdsrc[n0:]) // 1024, 'KB')
# La cornice da sala giochi (insegna, pannello, fiancate) resta fuori dal foglio: serve solo alla pagina.
pelle = {os.path.basename(f).rsplit('.', 1)[0]: f"data:image/{f.rsplit('.', 1)[1]};base64," + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(A + '/pelle/*.png') + glob.glob(A + '/pelle/*.webp'))}
open(R + '/src/atlas.js', 'w').write('// Generato da tools/build.py: non modificare a mano.\nexport const FRAMES = ' + json.dumps(frames, separators=(',', ':')) + ';\nexport const ATLAS_SRC = "' + src + '";\nexport const LUCI_SRC = "' + luci_src + '";\nexport const LUCIG_SRC = "' + lucig_src + '";\nexport const HD_SRC = ' + json.dumps(hdsrc) + ';\nexport const HDF = ' + json.dumps(hdf, separators=(',', ':')) + ';\nexport const TESTE = ' + open(A + '/teste.json').read() + ';\nexport const PELLE = ' + json.dumps(pelle) + ';\nexport const CASA = ' + json.dumps([json.load(open(f)) for f in sorted(glob.glob(R + '/dlc/*.dcw'))], ensure_ascii=False, separators=(',', ':')) + ';\n')
order = ['atlas', 'lingua', 'core', 'tinte', 'eroe', 'pacchi', 'audio', 'levels', 'cerchi', 'voci', 'world', 'quadri', 'seguito', 'scatto_gag', 'scatto_fx', 'scatto', 'actors', 'gente', 'compagni', 'mostri', 'bosses', 'capi', 'capi2', 'scenes', 'passaggi', 'palco', 'armi', 'coda', 'scenette', 'folla', 'ambienti', 'ospiti', 'duello', 'premi', 'regia', 'basso', 'extra', 'messaggi', 'energia', 'rapida', 'botteghe', 'battute', 'mondi', 'tappe', 'portali', 'giochi', 'menu', 'bonus', 'incontri', 'aiuti', 'finezze', 'cella', 'amici', 'nemesi', 'affari', 'strade', 'vignette', 'carattere', 'liuteria', 'torneo', 'segreti', 'cura', 'mira', 'consigli', 'bordi31', 'cartone', 'pedane31', 'nitido31', 'gigante31', 'luna30', 'capi30', 'supera', 'orbite', 'lente', 'abilita', 'viaggi', 'epoche', 'risate', 'trovate', 'nuove27', 'nuove29', 'divi30', 'gag30', 'mosse33', 'rullo33', 'lezioni31', 'attori', 'untasto', 'mimo', 'giuria', 'intermezzi', 'scelte', 'scelta_lingua', 'prima', 'partite', 'barra', 'blocco', 'sigla', 'nuvola', 'serrature', 'officina', 'laboratorio', 'armadio', 'chiavi', 'filmati', 'icone_elenco', 'pelle', 'tasti', 'icone', 'cartoline', 'pad', 'sala', 'main']
mod = {}
for m in order:
    p = f'{R}/src/{m}.js'
    if not os.path.exists(p): continue
    s = open(p).read()
    for q in re.findall(r'^import [^;]*\bas\b[^;]*;', s, flags=re.M): raise SystemExit('import con «as» in ' + p + ': i file si uniscono, gli alias spariscono. ' + q[:90])
    s = re.sub(r"^import .*?;\s*$", '', s, flags=re.M | re.S); s = re.sub(r'^export (?=const|let|function|class|async)', '', s, flags=re.M)
    if m == 'filmati': s = s.replace('/*BALOO*/', '@font-face{font-family:Baloo26;font-weight:400 800;src:url(data:font/woff2;base64,' + base64.b64encode(open(R + '/tre/dati/baloo.woff2', 'rb').read()).decode() + ') format("woff2")}')
    mod[m] = s
# Le lingue: i testi diventano trM(n, '…') e trG(n, '…'), e le righe inglesi (lingue/en.json) vanno in EN9. Un testo senza inglese resta in italiano e si vede nell'elenco qui sotto.
if os.environ.get('SOLO_IT') != '1':
    L = json.loads(subprocess.run(['node', R + '/tools/lingue/lingue.mjs', 'applica'], input=json.dumps(mod), capture_output=True, text=True, check=True).stdout); mod = L['moduli']; mod['lingua'] = mod['lingua'].replace('/*EN9*/[]', json.dumps(L['en'], ensure_ascii=False, separators=(',', ':')))
    if L['senza']: print('  senza inglese:', [str(q)[:90] for q in L['senza'][:5]])
    print('inglese:', len(L['en']), 'testi,', 'mancano ' + str(len(L['senza'])) + ' (node tools/lingue/lingue.mjs manca)' if L['senza'] else 'completo')
js = [f'// ==== {m}.js ====\n' + s for m, s in mod.items()]
# Due funzioni con lo stesso nome in moduli diversi si coprirebbero in silenzio: meglio fermarsi subito.
visti = {}
for blocco in js:
    m = blocco.split('====')[1].strip()
    for n in re.findall(r'^(?:async )?(?:function\*?|class|const|let) (\w+)', blocco, flags=re.M):
        if n in visti and visti[n] != m: raise SystemExit(f'nome doppio: {n} in {visti[n]} e {m}')
        visti[n] = m
html = open(R + '/src/pagina.html').read() if os.path.exists(R + '/src/pagina.html') else ''
if html:
    body = '(() => {\n"use strict";\n' + '\n'.join(js) + '\n})();'
    html = html.replace('<!--APERTURA-->', open(R + '/src/apertura.html').read().replace('/*BOTTO*/', base64.b64encode(open(R + '/assets/aperture/botto.woff2', 'rb').read()).decode()))
    open(R + '/index.html', 'w').write(html.split('/*GIOCO*/')[0] + body + html.split('/*GIOCO*/')[1])
print(len(items), 'fotogrammi, foglio', sheet.size, len(b.getvalue()) // 1024, 'KB, colori', len(cols))
# Il gestore esterno: una pagina a parte, con lo stesso foglio e lo stesso archivio del gioco.
def modulo(m):
    s = open(f'{R}/src/{m}.js').read(); s = re.sub(r"^import .*?;\s*$", '', s, flags=re.M | re.S); return re.sub(r'^export (?=const|let|function|class|async)', '', s, flags=re.M)
ges = open(R + '/src/gestore.html').read().split('/*GESTORE*/')
open(R + '/gestore.html', 'w').write(ges[0] + '(() => {\n"use strict";\n' + '\n'.join(re.sub(r'const HD_SRC = .*?;\n', 'const HD_SRC = [];\n', modulo(m), count=1) if m == 'atlas' else modulo(m) for m in ('atlas', 'lingua', 'core', 'tinte', 'eroe', 'pacchi', 'blocco', 'gestore')) + '\n})();' + ges[1])
