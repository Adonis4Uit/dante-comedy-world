"""Chiude i fogli del cartone anni '30 (assets/cartone/*.webp + cartone.json) in museo/cartone.js, che il gioco carica solo quando serve (0.1.30)."""
import base64, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from superhd import elenco
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = R + '/assets/cartone/'
J = json.load(open(D + 'cartone.json')); img = ['data:image/webp;base64,' + base64.b64encode(open(D + n + '.webp', 'rb').read()).decode() for n in J['fogli']]
open(R + '/museo/cartone.js', 'w').write('window.DCW_CARTONE=' + json.dumps({'v': 1, 'f': J['f'], 'img': img, 'pigri': J.get('pigri', 999), 'hd': {J['fogli'].index(k): v for k, v in elenco()['c'].items() if k in J['fogli']}}, separators=(',', ':')) + ';\n'); print(len(J['f']), 'disegni', len(img), 'fogli', os.path.getsize(R + '/museo/cartone.js') // 1024, 'KB')
