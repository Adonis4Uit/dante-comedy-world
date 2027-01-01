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
h = open(R + '/sito/home.html').read(); h = re.sub(r'url\(/\*F:([\w-]+)\*/\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open(f'{QUI}/caratteri/{m[1]}.woff2', 'rb').read()).decode() + ')', h); open(U + '/home.html', 'w').write(h)
manca = [f for f in set(re.findall(r'home-[\w-]+\.webp', h)) if not os.path.exists(f'{U}/{f}')]; print('home', sum(os.path.getsize(f'{U}/{f}') for f in os.listdir(U) if f.startswith('home')) // 1024, 'KB', 'mancano:', manca)
