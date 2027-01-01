"""Le pagine dei due libri come immagini, e la pagina web che le sfoglia."""
import sys, os, base64, json, glob, subprocess, re
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
U = sys.argv[1]; L = os.environ.get('LIBRI', '/tmp/libri'); QUI = os.path.dirname(os.path.abspath(__file__)); V = re.search(r"VERSIONE = '([\d.]+)'", open(QUI + '/../../src/core.js').read())[1]
B = [dict(id='manuale', t='Manuale di istruzioni', d='Comandi, eroi, mosse, armi, grafiche e guai. Trentasei pagine in A5: si stampa anche a libretto.', pdf='dante-comedy-world-manuale.pdf', k=148 / 210, px=900, ind=[['Avvertenze', 2], ['La storia', 3], ['Gli eroi', 4], ['Comandi', 6], ['Muoversi', 9], ['Combattere', 10], ['Armi', 14], ['In tasca', 16], ['Botteghe', 18], ['Il viaggio', 20], ['Tre grafiche', 24], ['Sala giochi', 25], ['Il gioco in 3D', 26], ['Se qualcosa non va', 30]]),
     dict(id='guida', t='Guida strategica', d='Le mappe intere di tutte le trenta tappe, i boss, il bestiario, le porte segrete e i trofei.', pdf='dante-comedy-world-guida-strategica.pdf', k=210 / 297, px=1240, ind=json.load(open(L + '/indice.json')))]
for q in B:
    f = f'{U}/{q["pdf"]}'; n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', f], capture_output=True, text=True).stdout)[1]); q['n'] = n; q['mb'] = round(os.path.getsize(f) / 1048576)
    def una(i): t = f'{U}/t{q["id"]}{i}'; subprocess.run(['pdftoppm', '-f', str(i), '-l', str(i), '-singlefile', '-scale-to-x', str(q['px']), '-scale-to-y', '-1', '-png', f, t], check=True); Image.open(t + '.png').convert('RGB').save(f'{U}/libro-{q["id"]}-{i:02d}.webp', quality=80, method=5); os.remove(t + '.png')
    with ThreadPoolExecutor(4) as T: list(T.map(una, range(1, n + 1)))
    del q['px']
h = open(QUI + '/../../sito/dcw-manual.html').read().replace('/*LIBRI*/[]', json.dumps(B, ensure_ascii=False)).replace('<span id="ver">0.1.25</span>', V); h = re.sub(r'url\(/\*F:([\w-]+)\*/\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open(f'{QUI}/caratteri/{m[1]}.woff2', 'rb').read()).decode() + ')', h); open(U + '/dcw-manual.html', 'w').write(h); print([(q['id'], q['n'], q['mb']) for q in B])
