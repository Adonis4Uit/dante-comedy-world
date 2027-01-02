"""Costruisce la Regia, la dashboard del sito: un file solo da sito/regia/. python3 tools/regia.py CARTELLA → regia.html e smarrita.html. Sul server servono anche sito/regia.js e sito/regia-avvisi.js, accanto a dante.js."""
import sys, os, base64, subprocess
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); S = R + '/sito/regia/'; U = sys.argv[1]; L = lambda n: open(S + n).read(); wf = lambda n: base64.b64encode(open(f'{R}/tools/guida/caratteri/{n}.woff2', 'rb').read()).decode()
css = L('stile.css')
for k, n in (('BANGERS', 'bangers-latin-400-normal'), ('ALE4', 'alegreya-sans-latin-400-normal'), ('ALE8', 'alegreya-sans-latin-800-normal')): css = css.replace(f'/*{k}*/', wf(n))
js = ''.join(L(n) for n in ('base.js', 'qr.js', 'immagini.js', 'editor.js', 'sezioni.js')); t = '/tmp/regia-prova.js'; open(t, 'w').write(js); subprocess.run(['node', '--check', t], check=True)
h = L('pagina.html').replace('/*STILE*/', css).replace('/*CODICE*/', js.replace('</script', '<\\/script')); open(U + '/regia.html', 'w').write(h); print('regia.html', len(h) // 1024, 'KB')
s = L('smarrita.html').replace('/*BANGERS*/', wf('bangers-latin-400-normal')).replace('/*COMIC7*/', wf('comic-neue-latin-700-normal')); open(U + '/smarrita.html', 'w').write(s)  # la pagina che si vede quando un indirizzo non esiste
