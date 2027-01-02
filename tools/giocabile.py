"""Prepara la cartella della versione giocabile dentro Claude: python3 tools/giocabile.py CARTELLA. Tutti i file stanno insieme e nessuno passa i 32 MB (le immagini del museo si dividono in due: la prima parte chiama la seconda)."""
import os, shutil, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = sys.argv[1]; os.makedirs(D, exist_ok=True)
for f in ('index.html', 'gestore.html'): shutil.copy(f'{R}/{f}', D)
# I disegni finissimi per i monitor grandi (hd-*.js) restano fuori: pesano 76 MB e senza di loro il gioco usa quelli normali.
for f in os.listdir(R + '/museo'):
    if not f.startswith('hd-'): shutil.copy(f'{R}/museo/{f}', D)
p = D + '/museo-immagini.js'; L = open(p).read().split('\n'); m = len(open(p).read()) / 2; n = 0
for i, r in enumerate(L):
    n += len(r)
    if n > m: break
open(p, 'w').write('\n'.join(L[:i + 1]).rstrip(',') + "};\ndocument.write('<script src=\"museo-immagini-2.js\"><\\/script>');\n")
open(D + '/museo-immagini-2.js', 'w').write('Object.assign(window.MUSEO_IMG,{' + '\n'.join(L[i + 1:]).rstrip().rstrip(';') + ');\n')
# Una versione intera non può passare i 256 MB, e ogni invio ne porta pochi file: nei pacchetti e nel museo i disegni in png diventano webp senza perdere un punto (un terzo in meno), e solo quelli grossi escono in file veri (quelli uguali si contano una volta sola). Il gioco li apre allo stesso modo, perché finiscono sempre in «img.src».
import base64, hashlib, io, re
from PIL import Image
Image.MAX_IMAGE_PIXELS = None; GROSSO = 440 << 10; NOMI = {}
def fuori(m):
    if len(m[2]) < 20000: return m[0]
    b = base64.b64decode(m[2]); k = hashlib.md5(b).hexdigest()[:12]
    if k not in NOMI:
        e = m[1]
        if e == 'png':
            o = io.BytesIO(); im = Image.open(io.BytesIO(b))
            if max(im.size) < 16000:
                im.convert('RGBA').save(o, 'WEBP', lossless=True, exact=True, quality=70, method=4)
                if o.tell() < len(b): b = o.getvalue(); e = 'webp'
        if len(b) > GROSSO: n = f"z{sum(1 for v in NOMI.values() if v[:2] == chr(34) + 'z') + 1}.{e}"; open(f'{D}/{n}', 'wb').write(b); NOMI[k] = f'"{n}"'
        else: NOMI[k] = f'"data:image/{e};base64,{base64.b64encode(b).decode()}"'
    return NOMI[k]
for f in sorted(os.listdir(D)):
    if f in ('cartone.js', 'super-grafica.js', 'copertine.js', 'tasti.js', 'personaggio.js', 'personaggio30.js', 'fogli.js', 'museo-immagini.js', 'museo-immagini-2.js') or f.startswith('museo-0'):
        s = open(f'{D}/{f}').read(); open(f'{D}/{f}', 'w').write(re.sub(r'"data:image/(\w+);base64,([^"]*)"', fuori, s))
for f in sorted(os.listdir(D)):
    if os.path.getsize(f'{D}/{f}') > 32 << 20: print('TROPPO GRANDE', f)
print(len(os.listdir(D)), 'file', sum(os.path.getsize(f'{D}/{f}') for f in os.listdir(D)) / 1048576, 'MB (al massimo 256)')
