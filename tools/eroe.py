"""Chiude i pezzi del personaggio su misura (assets/eroe/) in museo/personaggio.js, e quelli a inchiostro della Rubber hose (assets/eroe30/) in museo/personaggio30.js. Il gioco li carica solo quando servono."""
import base64, json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def chiudi(cartella, nome, v):
    D = f'{R}/assets/{cartella}/'; P = json.load(open(D + 'pezzi.json'))
    if P.get('sc'):  # nel cartone ogni testa ha una faccia sola: le tre facce sono lo stesso disegno
        for t in [t for t in P['teste'] if t in P['f']]: q = P['f'].pop(t); P['f'].update({f'{t}{i}': q for i in range(3)})
    P['img'] = {f[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(D + f, 'rb').read()).decode() for f in sorted(os.listdir(D)) if f.endswith('.webp')}
    open(f'{R}/museo/{nome}.js', 'w').write(f'window.{v}=' + json.dumps(P, separators=(',', ':')) + ';\n'); print(nome, len(P['f']), 'pezzi', os.path.getsize(f'{R}/museo/{nome}.js') // 1024, 'KB')
chiudi('eroe', 'personaggio', 'DCW_EROE'); chiudi('eroe30', 'personaggio30', 'DCW_EROE30')
