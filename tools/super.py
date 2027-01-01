"""Chiude i fogli della super grafica (assets/super/s*.webp + super.json) in museo/super-grafica.js, che il gioco carica solo quando serve."""
import base64, glob, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from superhd import elenco
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = R + '/assets/super/'
f = json.load(open(D + 'super.json')); img = ['data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode() for p in sorted(glob.glob(D + 's*.webp'), key=lambda q: int(os.path.basename(q)[1:-5]))]
f = {k: v for k, v in f.items() if v[0] < len(img)}
open(R + '/museo/super-grafica.js', 'w').write('window.DCW_SUPER=' + json.dumps({'v': 1, 'f': f, 'img': img, 'pigri': 12, 'hd': elenco()['s']}, separators=(',', ':')) + ';\n'); print(len(f), 'disegni', len(img), 'fogli', os.path.getsize(R + '/museo/super-grafica.js') // 1024, 'KB')
