"""I disegni grandi per i computer (0.1.31): da assets/superhd/h<n>.webp (2.5D, n = numero del foglio) e assets/superhd/c_<foglio>.webp (Rubber hose) a museo/hd-*.js, un file per foglio.
Il gioco ne apre uno alla volta, solo sui computer e solo quando quel foglio è in scena (src/nitido31.js). Nell'APK non entrano. Dopo: python3 tools/super.py e python3 tools/cartone.py, che scrivono l'elenco."""
import base64, glob, json, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = R + '/assets/superhd/'
def elenco():   # {'s': {numero: file}, 'c': {nome del foglio: file}}
    E = {'s': {}, 'c': {}}
    for f in glob.glob(D + '*.webp'):
        b = os.path.basename(f)[:-5]
        if b[0] == 'h' and b[1:].isdigit(): E['s'][int(b[1:])] = 's' + b[1:]
        elif b.startswith('c_'): E['c'][b[2:]] = ('gi-' if b in ('c_eroi', 'c_virgilio31') else 'c-') + b[2:].replace('_', '-')   # gli eroi della Rubber hose servono anche sul telefono, per il gigante
        elif b.startswith('b_'): E['s'][b[2:].replace('__', '/')] = 'b-' + b[2:].replace('__', '-').replace('_', '-')
    return E
if __name__ == '__main__':
    E = elenco(); J = json.load(open(R + '/assets/cartone/cartone.json')); t = 0
    for f in glob.glob(R + '/museo/hd-*.js') + glob.glob(R + '/museo/gi-*.js'): os.remove(f)
    def scrivi(p, n, base):
        g = Image.open(p).width; s = "(window.DCW_HD=window.DCW_HD||{})['%s']=[%s,'data:image/webp;base64,%s'];\n" % (n, round(g / base, 4), base64.b64encode(open(p, 'rb').read()).decode()); open(f"{R}/museo/{n if n.startswith('gi-') else 'hd-' + n}.js", 'w').write(s); return len(s)
    for i, n in E['s'].items(): t += scrivi(D + (f'h{i}' if isinstance(i, int) else 'b_' + i.replace('/', '__')) + '.webp', n, Image.open(f'{R}/assets/super/s{i}.webp').width if isinstance(i, int) else 320)
    for i, n in E['c'].items(): t += scrivi(f'{D}c_{i}.webp', n, Image.open(f'{R}/assets/cartone/{i}.webp').width)
    print(len(E['s']), 'del 2.5D', len(E['c']), 'Rubber hose', t // 1024 // 1024, 'MB')
