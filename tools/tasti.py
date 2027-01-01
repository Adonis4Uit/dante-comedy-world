"""Chiude i pacchetti dei tasti (assets/tasti: d_<stile>.webp i disegni, c_<corpo>.webp i corpi) in museo/tasti.js: il gioco li carica solo quando si scelgono (src/tasti.js). I fogli li prepara tools/arte/sandbox/pacco27.py."""
import base64, glob, json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = R + '/assets/tasti/'; F = {os.path.basename(f)[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(A + '*.webp'))}
M = json.load(open(A + 'misure.json')); D = {'cella': 160, 'nomi': json.load(open(A + 'nomi.json')), 'misure': {k: v for k, v in M.items() if 'd_' + k in F}, 'fogli': F}
open(R + '/museo/tasti.js', 'w').write('window.DCW_TASTI=' + json.dumps(D, separators=(',', ':')) + ';\n'); print(len(F), 'fogli', os.path.getsize(R + '/museo/tasti.js') // 1024, 'KB')
