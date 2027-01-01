"""Pezzi in comune di manuale e guida strategica: disegni presi dai fogli 2.5D, stile delle pagine, vignette. I libri si fanno con tools/guida/libri.sh."""
import re
import json, os, html
from PIL import Image
QUI = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(QUI, '../..'); DATI = os.environ.get('DATI', '/tmp/guida'); OUT = os.environ.get('LIBRI', '/tmp/libri'); os.makedirs(OUT + '/i', exist_ok=True)
S = json.load(open(R + '/assets/super/super.json')); S = S.get('f') or S; D = json.load(open(DATI + '/dati.json')); M = json.load(open(DATI + '/mappe.json')); FO = {}
E = lambda s: html.escape(str(s), quote=False)
GIOCO = json.load(open(R + '/lingue/en.json')) if os.environ.get('DCW_LINGUA') == 'en' else {}  # parole italiane scritte nei libri come chiavi: in inglese si passa da qui
for k in ('COME', 'SPIEGA'):
    for it, en in GIOCO.items():
        if isinstance(D.get(k), dict) and en in D[k] and it not in D[k]: D[k][it] = D[k][en]
NOMI = ['Dante', 'Virgilio', 'Beatrice', 'Lucifero', 'Caronte', 'Minosse', 'Cerbero', 'Pluto', 'Gerione', 'Anteo', 'San Pietro', 'Paradiso', 'Purgatorio', 'Inferno', 'Firenze', 'Ciacco', 'Matelda', 'Omero', 'Ovidio', 'Ugolino', 'Ulisse', 'Gemma', 'Paolo', 'Francesca', 'Acheronte', 'Stige', 'Flegetonte', 'Cocito', 'Dite', 'Malebolge', 'Limbo', 'Eneide', 'Commedia', 'Troia', 'Capaneo', 'Halloween', 'Natale', 'Farinata', 'Brunetto', 'Carrara', 'Vanni Fucci', 'Filippo Argenti', 'Medusa'] + (['Virgil', 'Lucifer', 'Charon', 'Minos', 'Cerberus', 'Plutus', 'Geryon', 'Antaeus', 'St. Peter', 'Saint Peter', 'Heaven', 'Hell', 'Purgatory', 'Florence', 'Homer', 'Ovid', 'Ulysses', 'Acheron', 'Styx', 'Phlegethon', 'Cocytus', 'Dis', 'Aeneid', 'Comedy', 'Troy', 'Capaneus', 'Christmas', 'Italian', 'Latin', 'Sunday', 'Sundays', 'I', 'I’m', 'I’ll', 'I’ve', 'I’d'] if GIOCO else [])
def frase(s):  # dal maiuscolo del gioco al testo normale, coi nomi propri a posto
    import re
    s = GIOCO.get(str(s), str(s)).lower(); s = re.sub(r'\{(\w+)\}', lambda m: ({'a': 'JUMP', 'b': 'ATTACK', 'c': 'SWAP', 'd': 'SUPER', 'e': 'SPECIAL', 'su': 'UP', 'giu': 'DOWN', 'salto': 'JUMP', 'borsa': 'BAG'} if GIOCO else {'a': 'SALTA', 'b': 'COLPO', 'c': 'CAMBIO', 'd': 'SUPER', 'e': 'SPECIALE', 'su': 'SU', 'giu': 'GIÙ', 'salto': 'SALTA', 'borsa': 'BORSA'}).get(m[1], m[1]), s)
    s = re.sub(r'(^|[.!?…] |« ?)([a-zà-ú])', lambda m: m[1] + m[2].upper(), s)
    for n in NOMI: s = re.sub(r'(?<![\wà-ú])' + n.lower() + r'(?![\wà-ú])', n, s, flags=re.I)
    return s.replace(' :', ':').replace(' .', '.').replace(' ,', ',').replace("'", '’')
titolo = lambda s: frase(s)
def disegno(n):  # un pezzo del foglio 2.5D come immagine
    q = S.get(n)
    if not q: q = S.get(n + '0')
    if not q: return None
    im = FO.setdefault(q[0], None) or FO.__setitem__(q[0], Image.open(f'{R}/assets/super/s{q[0]}.webp').convert('RGBA')) or FO[q[0]]; return im.crop((q[1], q[2], q[1] + q[3], q[2] + q[4]))
def fig(n, h=20, cls='', specchio=False, stile='', largo=0):  # <img> alto h millimetri
    f = 'i/' + n.replace('/', '_') + ('_s' if specchio else '') + '.png'; p = f'{OUT}/{f}'
    if not os.path.exists(p):
        im = disegno(n)
        if im is None: print('manca il disegno', n); return ''
        b = im.getbbox(); im = im.crop(b) if b else im; im = im.transpose(0) if specchio else im; im.thumbnail((900, 900), Image.LANCZOS); im.save(p, optimize=True)
    w, a = Image.open(p).size; h = min(h, largo * a / w) if largo else h; return f'<img class="{cls}" src="{f}" style="height:{h:.2f}mm;width:{h * w / a:.2f}mm;{stile}" alt="">'
_C30 = {}
def fig30(n, h=20, cls='', stile=''):  # un disegno del cartone (assets/cartone), alto h millimetri
    if not _C30: _C30.update(json.load(open(f'{R}/assets/cartone/cartone.json')))
    q = _C30['f'][n]; f = f'i/c30_{n.replace("/", "_")}.png'
    if not os.path.exists(f'{OUT}/{f}'): os.makedirs(f'{OUT}/i', exist_ok=True); Image.open(f'{R}/assets/cartone/{_C30["fogli"][q[0]]}.webp').convert('RGBA').crop((q[1], q[2], q[1] + q[3], q[2] + q[4])).save(f'{OUT}/{f}')
    return f'<img src="{f}" class="{cls}" style="height:{h}mm;{stile}">'
def quadro(f, nome=None, q=88, taglio=None, largo=None):  # un'illustrazione intera, come jpeg
    n = nome or os.path.basename(f).rsplit('.', 1)[0]; p = f'{OUT}/i/q_{n}.jpg'
    if not os.path.exists(p):
        im = Image.open(f if f[0] == '/' else R + '/' + f).convert('RGB'); im = im.crop(taglio) if taglio else im
        if largo: im = im.resize((largo, round(largo * im.height / im.width)), Image.LANCZOS)
        im.save(p, quality=q)
    return f'i/q_{n}.jpg'
FONT = ''.join(f"@font-face{{font-family:{f};font-weight:{w};font-style:{s};src:url({QUI}/caratteri/{n}.woff2)}}" for f, w, s, n in (('Gotico', 700, 'normal', 'grenze-gotisch-latin-700-normal'), ('Gotico', 900, 'normal', 'grenze-gotisch-latin-900-normal'), ('Sans', 400, 'normal', 'alegreya-sans-latin-400-normal'), ('Sans', 700, 'normal', 'alegreya-sans-latin-700-normal'), ('Sans', 800, 'normal', 'alegreya-sans-latin-800-normal'), ('Sans', 400, 'italic', 'alegreya-sans-latin-400-italic'), ('Penna', 400, 'normal', 'permanent-marker-latin-400-normal')))
CSS = FONT + """*{box-sizing:border-box;margin:0;padding:0}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:Sans;color:#1c1420;background:#fff}
.pg{position:relative;overflow:hidden;break-after:page;background:#fff}.pg:last-child{break-after:auto}h1,h2,h3{font-family:Gotico;font-weight:900;line-height:.92;letter-spacing:-.01em}img{display:block}b{font-weight:800}
.nuv{position:relative;background:#fff;border:.55mm solid #1c1420;border-radius:3.4mm;padding:1.8mm 2.6mm;line-height:1.18}.nuv:after{content:"";position:absolute;width:3mm;height:3mm;background:#fff;border:.55mm solid #1c1420;border-width:0 .55mm .55mm 0}.nuv.gi:after{bottom:-1.8mm;left:7mm;transform:rotate(45deg)}.nuv.gd:after{bottom:-1.8mm;right:7mm;transform:rotate(45deg)}.nuv.sx:after{left:-1.8mm;top:3.4mm;transform:rotate(135deg)}.nuv.dx:after{right:-1.8mm;top:3.4mm;transform:rotate(-45deg)}
.penna{font-family:Penna;color:#d5123c;line-height:1.08}.parla{display:flex;gap:3.4mm;align-items:center}.parla>img{flex:none}.parla .nuv{flex:1}
"""
def parla(chi, testo, h=16, lato='sx', faccia=0):  # vignetta: ritratto e fumetto
    r = fig(f'ritratti/{chi}{faccia}', h, specchio=lato == 'dx'); f = f'<div class="nuv {lato}">{testo}</div>'; return f'<div class="parla">{r + f if lato == "sx" else f + r}</div>'
def pagina(corpo, cls='', stile=''): return f'<section class="pg {cls}" style="{stile}">{corpo}</section>'
EN = os.environ.get('DCW_LINGUA') == 'en'  # i libri in inglese: i testi del gioco arrivano già tradotti da dati.json, quelli scritti qui si traducono pezzo per pezzo con lingue/libri-en.json
LEN = json.loads(open(R + '/lingue/libri-en.json').read().replace('{V}', re.search(r"VERSIONE = '([0-9.]+)'", open(R + '/src/core.js').read())[1])) if os.path.exists(R + '/lingue/libri-en.json') else {}  # {V} = la versione di adesso
NODO = re.compile(r'(<style.*?</style>)|>([^<>]+)<', re.S); pulito = lambda t: re.sub(r'\s+', ' ', t).strip()
def nodi(h): return [pulito(m[2]) for m in NODO.finditer(h) if m[2] and re.search('[A-Za-zÀ-ú]{2}', m[2])]
def in_inglese(h):
    def uno(m):
        if m[1] or not m[2]: return m[0]
        t = pulito(m[2]); v = LEN.get(t); return m[0] if v is None else '>' + re.match(r'\s*', m[2])[0] + v + re.search(r'\s*$', m[2])[0] + '<'
    return re.sub(NODO, uno, h).replace('<html lang="it">', '<html lang="en">')
def scrivi(nome, titolo, css, pagine):
    h = f'<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>{titolo}</title><style>{CSS}{css}</style></head><body>{"".join(pagine)}</body></html>'; open(f'{OUT}/{nome}.nodi.json', 'w').write(json.dumps(nodi(h), ensure_ascii=False))
    open(f'{OUT}/{nome}.html', 'w').write(in_inglese(h) if EN else h); print(nome, len(pagine), 'pagine')

VERS = re.search(r"VERSIONE = '([0-9.]+)'", open(R + '/src/core.js').read()).group(1)
