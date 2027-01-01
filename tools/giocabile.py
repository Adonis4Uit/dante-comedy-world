"""Prepara la cartella della versione giocabile dentro Claude: python3 tools/giocabile.py CARTELLA. Tutti i file stanno insieme e nessuno passa i 32 MB (le immagini del museo si dividono in due: la prima parte chiama la seconda)."""
import os, shutil, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = sys.argv[1]; os.makedirs(D, exist_ok=True)
for f in ('index.html', 'gestore.html'): shutil.copy(f'{R}/{f}', D)
for f in os.listdir(R + '/museo'): shutil.copy(f'{R}/museo/{f}', D)
p = D + '/museo-immagini.js'; L = open(p).read().split('\n'); m = len(open(p).read()) / 2; n = 0
for i, r in enumerate(L):
    n += len(r)
    if n > m: break
open(p, 'w').write('\n'.join(L[:i + 1]).rstrip(',') + "};\ndocument.write('<script src=\"museo-immagini-2.js\"><\\/script>');\n")
open(D + '/museo-immagini-2.js', 'w').write('Object.assign(window.MUSEO_IMG,{' + '\n'.join(L[i + 1:]).rstrip().rstrip(';') + ');\n')
# Una versione intera non può passare i 256 MB: nei pacchetti le immagini grandi escono in file veri (un quarto più piccoli, e quelle uguali si contano una volta sola). Il gioco le apre allo stesso modo, perché finiscono sempre in «img.src».
import base64, hashlib, re
def fuori(m):
    if len(m[2]) < MINIMO: return m[0]
    b = base64.b64decode(m[2]); n = 'z' + hashlib.md5(b).hexdigest()[:12] + '.' + m[1]; q = f'{D}/{n}'
    if not os.path.exists(q): open(q, 'wb').write(b)
    return f'"{n}"'
for f, MINIMO in (('cartone.js', 4000), ('super-grafica.js', 4000), ('copertine.js', 4000), ('tasti.js', 4000), ('personaggio.js', 4000), ('fogli.js', 4000), ('museo-immagini.js', 120000), ('museo-immagini-2.js', 120000)):
    s = open(f'{D}/{f}').read(); open(f'{D}/{f}', 'w').write(re.sub(r'"data:image/(\w+);base64,([^"]*)"', fuori, s))
for f in sorted(os.listdir(D)):
    if os.path.getsize(f'{D}/{f}') > 32 << 20: print('TROPPO GRANDE', f)
print(len(os.listdir(D)), 'file', sum(os.path.getsize(f'{D}/{f}') for f in os.listdir(D)) / 1048576, 'MB (al massimo 256)')
