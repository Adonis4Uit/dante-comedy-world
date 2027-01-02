"""I disegni e la pagina della home del gioco (sito/home.html): python3 tools/guida/casa.py CARTELLA. Il sito serve solo file nella stessa cartella: tutto si chiama home-*."""
import sys, os, re, base64; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *; U = sys.argv[1]; os.makedirs(U, exist_ok=True); FT = os.environ.get('FOTO', '/tmp/foto')
def salva(im, n, q=84): im.save(f'{U}/home-{n}.webp', quality=q, method=6)
def spr(k, n, alto=520):
    im = disegno(k); im = im.crop(im.getbbox()); z = min(2.2, alto / im.height); im = im.resize((round(im.width * z), round(im.height * z)), Image.LANCZOS); salva(im, n, 88)
for k, n, h in (('dante/fermo0', 'dante', 620), ('dante/svenuto', 'dante-giu', 220), ('dante/cade', 'dante-cade', 300), ('dante/colpito', 'dante-urla', 300), ('dante/aereo', 'dante-aereo', 300), ('dante/occhi', 'dante-paura', 400), ('dante/vittoria', 'dante-sviene', 460), ('virgilio/fermo0', 'virgilio', 620), ('virgilio/vergogna', 'virgilio-uff', 620), ('virgilio/lanterna', 'virgilio-luce', 320), ('bea/fermo0', 'bea', 620), ('bea/elettrica', 'bea-suona', 620), ('bea/corsa1', 'bea-corre', 420), ('icone/rima', 'rima', 130), ('boss/diavolo0', 'diavolo', 260), ('boss/lucifero0', 'lucifero', 640), ('titolo/logo', 'logo', 464)): spr(k, n, h)
for k in 'pietro lupa caronte minosse amanti cerbero pluto furiaA gerione anteo'.split(): spr(f'boss/{k}0', 'b-' + k, 420)
for k, n in (('scena/arpa', 'arpa'), ('nuvola', 'nuvola'), ('nuvola2', 'nuvola2'), ('nemici/cherubo0', 'cherubo'), ('comparse/pecora0', 'pecora'), ('icone/pagina', 'foglio'), ('comparse/gufo0', 'gufo'), ('nemici/valigia0', 'valigia'), ('nemici/pipistrello0', 'pipi'), ('scena/candelabro', 'candela'), ('icone/chitarra', 'chitarra'), ('cosa/stalattite', 'ghiaccio'), ('icone/fiorino', 'fiorino')):
    try: spr(k, 'o-' + n, 260)
    except Exception as e: print('non trovato', k, e)
salva(disegno('sfondi/discesa').convert('RGB'), 'discesa', 82)
for k in 'paradiso selva acheronte limbo lussuria gola avarizia dite malebolge cocito'.split(): im = Image.open(f'{R}/assets/hd/copertine/{k}.webp').convert('RGB').crop((0, 0, 640, 298)); salva(im.resize((1440, 670), Image.LANCZOS), k, 78)
for k in ('palco', 'ghiaccio'): salva(Image.open(f'{R}/assets/hd/sfondi/{k}.webp').convert('RGB').resize((1440, 810), Image.LANCZOS), k, 74)
for a, b in (('g8', 'g8'), ('g16', 'g16'), ('g32', 'g32'), ('d2', 'd2'), ('d9', 'd9'), ('d14', 'd14')): im = Image.open(f'{FT}/{a}.png').convert('RGB'); salva(im.resize((1280, 720), Image.NEAREST if a == 'g8' else Image.LANCZOS), b, 82)
# la seconda home (0.1.26): disegni a fumetti, primi piani, copertine a 8 bit sotto la lente, film, giochino nelle tre epoche
import glob, json, shutil
for f in glob.glob(R + '/assets/fumetto/*.webp'): shutil.copy(f, f'{U}/home-' + os.path.basename(f))
for a in ('luci', 'firenze', 'firenze-alto'): os.replace(f'{U}/home-f-{a}.webp', f'{U}/home-f-{a}2.webp')  # il Lucifero giusto (0.1.31): nome nuovo, se no il browser tiene quello di prima
for a, b in (('fumetto', 'i-dante'), ('beafumetto', 'i-bea'), ('virgfumetto', 'i-virg')): salva(Image.open(f'{R}/assets/appicone/{a}.webp').convert('RGB'), b, 78)
for k in 'paradiso selva acheronte limbo lussuria gola avarizia dite malebolge cocito'.split(): p = f'{R}/assets/copertine/{k}.png'; im = Image.open(p).convert('RGB'); im = im.crop((0, 0, im.width, round(im.width * 290 / 640))); im.save(f'{U}/home-8-{k}.webp', lossless=True, method=6)
salva(Image.open(f'{FT}/d12.png').convert('RGB').resize((1280, 720), Image.LANCZOS), 'd12', 82)
# il cartone anni '30 (0.1.30): la copertina e le foto di tools/prove/foto30.mjs
salva(Image.open(f'{R}/assets/pelle/sk_cartone.webp').convert('RGB').resize((1440, 810), Image.LANCZOS), '30-cop', 84)
for k in 'luna0 gram2 tort0 sveg1 gola divi2 cocito nero'.split(): salva(Image.open(f'{FT}/n30/{k}.png').convert('RGB').resize((960, 540), Image.LANCZOS), '30-' + k, 82)
# la discesa (0.1.31): la manopola delle quattro grafiche, i ricercati, il volantino della bottega
for g in (8, 16, 32, 30): salva(Image.open(f'{FT}/n31/ped{g}.png').convert('RGB'), f'e-{g}', 84)
CJ = json.load(open(R + '/assets/cartone/cartone.json'))
for k in 'paradiso selva acheronte limbo lussuria gola avarizia dite malebolge cocito'.split():
    h = f'{R}/assets/superhd/b_copertine__{k}.webp'; im = Image.open(h if os.path.exists(h) else f'{R}/assets/hd/copertine/{k}.webp').convert('RGB'); salva(im.crop((0, 0, im.width, round(im.width * 290 / 640))).resize((1440, 652), Image.LANCZOS), 'c2-' + k, 84)
    m = CJ['f']['copertine/' + k]; im = Image.open(f"{R}/assets/cartone/{CJ['fogli'][m[0]]}.webp").convert('RGB').crop((m[1], m[2], m[1] + m[3], m[2] + m[4])); salva(im.crop((0, 0, im.width, round(im.width * 290 / 640))).resize((1440, 652), Image.LANCZOS), 'c3-' + k, 82)
FG = os.environ.get('FIGURINE', '/tmp/figurine')
spr('boss/lucifero0', 'b-lucifero', 460)
def figu(k, n, h): im = Image.open(f'{FG}/30/{k}.png').convert('RGBA'); im = im.crop(im.getbbox()); im.resize((round(im.width * h / im.height), h), Image.LANCZOS).save(f'{U}/home-{n}.webp', quality=88, method=6)
figu('cart-luna0', 'b-luna', 420)
# le offerte (0.1.33): disegni grandi fatti apposta (assets/fumetto/offerte), non le iconcine del gioco ingrandite. E la biblioteca: copertine vere, prese dalla prima pagina dei PDF (LIBRI e LIBRETTO dicono dove stanno).
for f in glob.glob(R + '/assets/fumetto/offerte/*.webp'): shutil.copy(f, f'{U}/home-o10-' + os.path.basename(f))
for n, f in (('manuale', '{L}/dante-comedy-world-manuale.pdf'), ('manuale-en', '{L}/dante-comedy-world-manual.pdf'), ('guida', '{L}/dante-comedy-world-guida-strategica.pdf'), ('guida-en', '{L}/dante-comedy-world-strategy-guide.pdf'), ('libretto', '{B}/libretto.pdf'), ('libretto-en', '{B}/libretto-en.pdf')):
    f = f.format(L=os.environ.get('LIBRI', '/tmp/libri/dcw-manual'), B=os.environ.get('LIBRETTO', '/tmp/catalogo'))
    if os.path.exists(f): os.system(f'pdftoppm -r 170 -f 1 -l 1 -singlefile -png "{f}" /tmp/cop9'); im = Image.open('/tmp/cop9.png').convert('RGB'); salva(im.resize((560, round(im.height * 560 / im.width)), Image.LANCZOS), 'cop-' + n, 86)
    else: print('manca', f)
# i due teatrini (0.1.33): i manifesti della biblioteca a strati (assets/fumetto/strati), che si muovono mentre si scorre, e le pagine vere che si aprono a ventaglio
for f in glob.glob(R + '/assets/fumetto/strati/*.webp'): shutil.copy(f, f'{U}/home-st-' + os.path.basename(f))
for n, f, P in (('m', '{L}/dante-comedy-world-manuale.pdf', (4, 23, 35)), ('m-en', '{L}/dante-comedy-world-manual.pdf', (4, 23, 35)), ('g', '{L}/dante-comedy-world-guida-strategica.pdf', (10, 25, 50)), ('g-en', '{L}/dante-comedy-world-strategy-guide.pdf', (10, 25, 50)), ('l', '{B}/libretto.pdf', (3, 6, 12, 15, 20)), ('l-en', '{B}/libretto-en.pdf', (3, 6, 12, 15, 20))):
    f = f.format(L=os.environ.get('LIBRI', '/tmp/libri/dcw-manual'), B=os.environ.get('LIBRETTO', '/tmp/catalogo')); b, e = (n.split('-') + [''])[:2]
    for q in P: os.system(f'pdftoppm -r 110 -f {q} -l {q} -singlefile -png "{f}" /tmp/pg9'); im = Image.open('/tmp/pg9.png').convert('RGB'); salva(im.resize((420, round(im.height * 420 / im.width)), Image.LANCZOS), f'pg-{b}{q}' + (f'-{e}' if e else ''), 82)
PZ = {'corre0': 'dante/corsa0', 'corre1': 'dante/corsa1', 'corre2': 'dante/corsa2', 'corre3': 'dante/corsa3', 'salta': 'dante/salto', 'giu': 'dante/svenuto', 'tronco0': 'nemici/tronco0', 'tronco1': 'nemici/tronco1', 'valigia0': 'nemici/valigia0', 'valigia1': 'nemici/valigia1', 'vola0': 'nemici/pipistrello0', 'vola1': 'nemici/pipistrello1', 'rima': 'icone/rima'}; SPR = []
for e in range(3):
    T = {}; x = 0; h = 0; L = []
    for n, k in PZ.items():
        im = disegno(k) if e == 2 else Image.open(f'{R}/assets/{"hd/" if e else ""}{k}.png').convert('RGBA'); im = im.crop(im.getbbox()); L.append((n, im)); h = max(h, im.height)
    F = Image.new('RGBA', (sum(i.width + 2 for _, i in L), h))
    for n, im in L: F.paste(im, (x, 0)); T[n] = [x, 0, im.width, im.height, im.width // 2]; x += im.width + 2
    F.save(f'{U}/home-c-{e}.webp', lossless=e < 2, quality=90, method=6); SPR.append(T); B = Image.open(R + ('/assets/sfondi/selva.png' if not e else '/assets/hd/sfondi/selva.webp')).convert('RGB'); B = B.resize((1280, 720), Image.LANCZOS) if e == 2 else B; B.save(f'{U}/home-cs-{e}.webp', lossless=e == 0, quality=84, method=6)
film = os.environ.get('FILM', '/tmp/filmout') + '/film-fuga-sottotitoli.mp4'
if os.path.exists(film): shutil.copy(film, U + '/home-film.mp4'); os.system(f'ffmpeg -v error -y -ss 10.9 -i {R}/museo/film-fuga.mp4 -frames:v 1 /tmp/film_po.png'); salva(Image.open('/tmp/film_po.png').convert('RGB'), 'film', 80)
pr = open(R + '/sito/home-prima.html').read(); pr = re.sub(r'url\(/\*F:([\w-]+)\*/\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open(f'{QUI}/caratteri/{m[1]}.woff2', 'rb').read()).decode() + ')', pr); open(U + '/home-prima.html', 'w').write(pr)
if os.path.exists(film.replace('sottotitoli', 'subtitles')): shutil.copy(film.replace('sottotitoli', 'subtitles'), U + '/home-film-en.mp4')
def pagina(n):
    h = open(f'{R}/sito/{n}.html').read(); h = h.replace('/*SPRITE*/null', json.dumps(SPR, separators=(',', ':'))); h = re.sub(r'url\(/\*F:([\w-]+)\*/\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open(f'{QUI}/caratteri/{m[1]}.woff2', 'rb').read()).decode() + ')', h); open(f'{U}/{n}.html', 'w').write(h); return h
os.system(f'python3 {QUI}/inglese.py'); h = pagina('home') + pagina('home-en') + pagina('home-due') + pagina('home-due-en')  # la home in inglese nasce da quella italiana
manca = [f for f in set(re.findall(r'home-[\w-]+\.(?:webp|mp4)', h)) if not os.path.exists(f'{U}/{f}')]; print('home', sum(os.path.getsize(f'{U}/{f}') for f in os.listdir(U) if f.startswith('home')) // 1024, 'KB', 'mancano:', manca)
