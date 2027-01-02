"""Le pagine dei due libri come immagini, e la pagina web che le sfoglia."""
import sys, os, base64, json, glob, subprocess, re
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
U = sys.argv[1]; L = os.environ.get('LIBRI', '/tmp/libri'); QUI = os.path.dirname(os.path.abspath(__file__)); V = re.search(r"VERSIONE = '([\d.]+)'", open(QUI + '/../../src/core.js').read())[1]
EN = os.environ.get('DCW_LINGUA') == 'en'; H = re.findall(r'<section class="pg[^"]*"[^>]*>(.*?)</section>', open(L + '/manuale.html').read(), re.S); capi = [[re.sub(r'<[^>]+>', '', q) for q in re.findall(r'<h[12][^>]*>(.*?)</h[12]>', h, re.S)] for h in H]
def dove(t): return next((i + 1 for i, c in enumerate(capi) if i > 1 and t in c or i == 1 and t in c), None)  # a che pagina comincia un capitolo: si legge dal libro, così l'indice non resta indietro
VOCI = ['Warnings', 'The story', 'The heroes', 'Controls', 'Moving', 'Fighting', 'Weapons', 'In your pocket', 'Shops and temptations', 'The journey', 'Four kinds of graphics', 'Arcade', 'The 3D game', 'If something goes wrong'] if EN else ['Avvertenze', 'La storia', 'Gli eroi', 'Comandi', 'Muoversi', 'Combattere', 'Armi', 'In tasca', 'Botteghe e tentazioni', 'Il viaggio', 'Quattro grafiche', 'Sala giochi', 'Il gioco in 3D', 'Se qualcosa non va']
IND = [[v, dove(v)] for v in VOCI]; print('capitoli senza pagina:', [v for v, n in IND if not n]); IND = [q for q in IND if q[1]]
LEN = json.load(open(QUI + '/../../lingue/libri-en.json')); G = [[LEN.get(t, re.sub(r'^(\d+\. )(.*)$', lambda m: m[1] + LEN.get(m[2], m[2]), t)) if EN else t, n] for t, n in json.load(open(L + '/indice.json'))]
B = [dict(id='manual', t='Instruction manual', d='Controls, heroes, moves, weapons, graphics and trouble. %d pages in A5: you can print it as a booklet too.' % len(H), pdf='dante-comedy-world-manual.pdf', k=148 / 210, px=900, ind=IND), dict(id='guide', t='Strategy guide', d='The full maps of all thirty stages, the bosses, the bestiary, the secret doors and the trophies.', pdf='dante-comedy-world-strategy-guide.pdf', k=210 / 297, px=1240, ind=G)] if EN else [dict(id='manuale', t='Manuale di istruzioni', d='Comandi, eroi, mosse, armi, grafiche e guai. %d pagine in A5: si stampa anche a libretto.' % len(H), pdf='dante-comedy-world-manuale.pdf', k=148 / 210, px=900, ind=IND), dict(id='guida', t='Guida strategica', d='Le mappe intere di tutte le trenta tappe, i boss, il bestiario, le porte segrete e i trofei.', pdf='dante-comedy-world-guida-strategica.pdf', k=210 / 297, px=1240, ind=G)]
for q in B:
    f = f'{U}/{q["pdf"]}'; n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', f], capture_output=True, text=True).stdout)[1]); q['n'] = n; q['mb'] = round(os.path.getsize(f) / 1048576)
    def una(i): t = f'{U}/t{q["id"]}{i}'; subprocess.run(['pdftoppm', '-f', str(i), '-l', str(i), '-singlefile', '-scale-to-x', str(q['px']), '-scale-to-y', '-1', '-png', f, t], check=True); Image.open(t + '.png').convert('RGB').save(f'{U}/libro-{q["id"]}-{i:02d}.webp', quality=80, method=5); os.remove(t + '.png')
    with ThreadPoolExecutor(4) as T: list(T.map(una, range(1, n + 1)))
    del q['px']
h = open(QUI + '/../../sito/dcw-manual.html').read(); assert '/*LIBRI*/[]' in h and '{V}' in h, 'sito/dcw-manual.html è il modello: non va sostituito con la pagina finita'
if EN:
    for a, b in (l.split('|') for l in '''<html lang="it">|<html lang="en">
Manuale e guida strategica · Dante|Manual and strategy guide · Dante
Il manuale del gioco e la guida strategica di Dante Comedy World, da sfogliare, stampare e scaricare.|The Dante Comedy World manual and strategy guide, to browse, print and download.
href="./"|href="en"
href="game">Gioca|href="game?lang=en">Play
<a href="manual-en" hreflang="en" lang="en">English</a>|<a href="manual" hreflang="it" lang="it">Italiano</a>
Da leggere prima di svenire|Read before fainting
Due libri, scritti da Virgilio e corretti da Beatrice col pennarello. Si sfogliano qui, si scaricano, si stampano.|Two books, written by Virgil and corrected by Beatrice with a marker pen. Browse them here, download them, print them.
Un gioco di AdoniS4U. Versione|A game by AdoniS4U. Version
content="Manuale e guida di Dante Comedy World"|content="Dante Comedy World: manual and guide"
aria-label="Lettore"|aria-label="Reader"
id="bind">Indice|id="bind">Contents
aria-label="Indice"|aria-label="Contents"
download>Scarica<|download>Download<
aria-label="Chiudi"|aria-label="Close"
aria-label="Pagina prima"|aria-label="Previous page"
aria-label="Pagina dopo"|aria-label="Next page"
aria-label="Vai alla pagina"|aria-label="Go to page"
aria-label="Sfoglia: |aria-label="Browse: 
">Sfoglia</button>|">Browse</button>
>Stampa</a>|>Print</a>
alt="Pagina |alt="Page '''.split('\n')):
        assert a in h, a; h = h.replace(a, b)
h = h.replace('/*LIBRI*/[]', json.dumps(B, ensure_ascii=False)).replace('{V}', V); h = re.sub(r'url\(/\*F:([\w-]+)\*/\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open(f'{QUI}/caratteri/{m[1]}.woff2', 'rb').read()).decode() + ')', h); open(U + ('/dcw-manual-en.html' if EN else '/dcw-manual.html'), 'w').write(h); print([(q['id'], q['n'], q['mb']) for q in B])
