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
# il cartone: i fogli in due file, il secondo si aggiunge in fondo all'elenco (caricaCartone lo chiama da solo)
import json
p = D + '/cartone.js'; J = json.loads(open(p).read()[len('window.DCW_CARTONE='):].rstrip().rstrip(';')); k = len(J['img']) // 2; due = J['img'][k:]; J['img'] = J['img'][:k]; J['altro'] = 'cartone-2.js'
open(p, 'w').write('window.DCW_CARTONE=' + json.dumps(J, separators=(',', ':')) + ';\n'); open(D + '/cartone-2.js', 'w').write('window.DCW_CARTONE.img.push(...' + json.dumps(due) + ');\n')
for f in sorted(os.listdir(D)):
    if os.path.getsize(f'{D}/{f}') > 32 << 20: print('TROPPO GRANDE', f)
print(len(os.listdir(D)), 'file')
