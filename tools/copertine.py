"""Chiude i tagli in più delle copertine del cabinato (assets/copertine/*.webp) in museo/copertine.js: il gioco li carica solo quando li mostra."""
import base64, glob, json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = {os.path.basename(p)[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode() for p in sorted(glob.glob(R + '/assets/copertine/*.webp'))}
open(R + '/museo/copertine.js', 'w').write('window.DCW_COP=' + json.dumps(D, separators=(',', ':')) + ';\n'); print(len(D), 'tagli', os.path.getsize(R + '/museo/copertine.js') // 1024, 'KB')
