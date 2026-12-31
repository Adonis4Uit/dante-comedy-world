"""Chiude i pezzi del personaggio su misura (assets/eroe/) in museo/personaggio.js, che il gioco carica solo quando serve."""
import base64, json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = R + '/assets/eroe/'
P = json.load(open(D + 'pezzi.json')); P['img'] = {f[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(D + f, 'rb').read()).decode() for f in sorted(os.listdir(D)) if f.endswith('.webp')}
open(R + '/museo/personaggio.js', 'w').write('window.DCW_EROE=' + json.dumps(P, separators=(',', ':')) + ';\n'); print(len(P['f']), 'pezzi', os.path.getsize(R + '/museo/personaggio.js') // 1024, 'KB')
