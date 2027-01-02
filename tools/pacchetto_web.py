"""Prepara la versione web installabile (cartella pronta da caricare su qualsiasi sito) e la mette in uno zip."""
import os, re, sys, zipfile, json, io
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = sys.argv[1] if len(sys.argv) > 1 else 'dante-comedy-world-web.zip'
ver = re.search(r"VERSIONE = '([0-9.]+)'", open(R + '/src/core.js').read()).group(1)
h = open(R + '/index.html').read()
testa = '<link rel="manifest" href="app.webmanifest">\n<link rel="icon" href="icona-192.png">\n<link rel="apple-touch-icon" href="icona-192.png">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<style>'
# La versione web prova a usare i salvataggi del sito (se il server li tiene).
h = h.replace('<script>', '<script>window.DCWNuvola=1;</script>\n<script>', 1)
h = h.replace('<style>', testa, 1).replace('</body>', '<script>if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});</script>\n</body>', 1)
man = dict(name='Dante Comedy World', short_name='Dante Comedy', description='Gioco a piattaforme a 8 bit, parodia della Divina Commedia.', lang='it', id='/dantecomedyworld/', start_url='index.html', scope='./', display='fullscreen', orientation='any', background_color='#000000', theme_color='#000000', categories=['games'],
           icons=[dict(src=f'icona-{s}.png', sizes=f'{s}x{s}', type='image/png', purpose='any') for s in (192, 512)])
sw = """// Il gioco resta giocabile anche senza rete.
const C='dcw-%s',F=['./','index.html','gestore.html','app.webmanifest','icona-192.png','icona-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dcw-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.url.includes('/api/')||/\\.(mp4|pdf)$/.test(new URL(e.request.url).pathname))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
""" % ver
leg = f"""DANTE COMEDY WORLD {ver} · versione web
(c) 2026-2027 AdoniS4U

Carica tutti questi file in una cartella del tuo sito (con https) e apri l'indirizzo.
Da telefono e da computer il browser propone «Installa» o «Aggiungi a schermata Home»: poi si gioca anche senza rete.
Va bene anche aprire index.html direttamente dal computer.
"""
ic = Image.open(R + '/desktop/icona.png')
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    z.writestr('index.html', h); z.writestr('app.webmanifest', json.dumps(man, ensure_ascii=False, indent=1)); z.writestr('sw.js', sw); z.writestr('LEGGIMI.txt', leg); z.write(R + '/gestore.html', 'gestore.html')
    for f in sorted(os.listdir(R + '/museo')):
        if f.endswith(('.html', '.js', '.webp', '.mp4')): z.write(R + '/museo/' + f, f)
    z.writestr('versione.json', json.dumps(dict(v=ver, link='https://github.com/Adonis4Uit/dante-comedy-world/releases')))
    # Le pagine nuove del sito (catalogo, libretto, home) non passano di qui: stanno solo sul sito, così un aggiornamento del gioco non le copre.
    for f in ('presentazione-prima.html', 'libretto-prima.html', 'libretto-prima.pdf', 'trailer.mp4', 'trailer.jpg'):
        if os.path.exists(R + '/sito/pagine/' + f): z.write(R + '/sito/pagine/' + f, f)
    for s in (192, 512): b = io.BytesIO(); ic.resize((s, s), Image.LANCZOS).save(b, 'PNG', optimize=True); z.writestr(f'icona-{s}.png', b.getvalue())
print(OUT, os.path.getsize(OUT) // 1024, 'KB')
