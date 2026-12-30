"""Fogli di riferimento per la super grafica (2.5D): 12 sprite HD (4x3) su fondo grigio, ingranditi senza sfumare.
Si danno al generatore come disposizione da rispettare: così ogni riquadro torna indietro nello stesso posto e si ritaglia da solo (tools/arte/ritaglia.py).
uso: python3 tools/arte/fogli.py cartella_di_uscita   -> <gruppo><n>.png e fogli.json"""
import sys, json, os, re, glob
from collections import OrderedDict
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/hd/')
def foglio(dove, nome, L, col=4, rig=3):
    W, H = 2048, 1536; cw, ch = W // col, H // rig; M = Image.new('RGB', (W, H), (128, 128, 128)); im = [Image.open(R + n + '.png').convert('RGBA') for n in L]
    for i, a in enumerate(im):
        z = min((cw - 70) / a.width, (ch - 70) / a.height); z = max(1, min(8, int(z))) if z >= 1 else z
        b = a.resize((max(1, int(a.width * z)), max(1, int(a.height * z))), 0); M.paste(b, ((i % col) * cw + (cw - b.width) // 2, (i // col) * ch + (ch - b.height) // 2), b)
    M.quantize(64).save(os.path.join(dove, nome + '.png'))
def gruppi(nomi, n):
    G = OrderedDict(); out, cur = [], []
    for k in nomi: G.setdefault(re.sub(r'\d+$', '', k), []).append(k)
    for v in G.values():
        while len(v) > n: out.append(v[:n]); v = v[n:]
        if len(cur) + len(v) > n: out.append(cur); cur = []
        cur = cur + v
    if cur: out.append(cur)
    return out
# cartella: (sigla, colonne, righe)
COSA = {'dante': ('dante', 4, 3), 'virgilio': ('virg', 4, 3), 'bea': ('bea', 4, 3), 'nemici': ('nem', 4, 3), 'boss': ('boss', 4, 3), 'scena': ('scena', 5, 4), 'comparse': ('comp', 4, 3), 'ospiti': ('ospiti', 4, 3), 'celebri': ('celebri', 4, 3), 'icone': ('icone', 6, 5), 'abiti': ('abiti', 5, 4), 'gemma': ('gemma', 4, 3), 'ritratti': ('ritr', 5, 4)}
if __name__ == '__main__':
    dove = sys.argv[1]; os.makedirs(dove, exist_ok=True); ind = {}
    for d, (s, c, r) in COSA.items():
        nomi = sorted(os.path.basename(f)[:-4] for f in glob.glob(R + d + '/*.png'))
        for i, q in enumerate(gruppi(nomi, c * r)): foglio(dove, f'{s}{i}', [d + '/' + x for x in q], c, r); ind[f'{s}{i}'] = {'col': c, 'rig': r, 'l': [d + '/' + x for x in q]}
    json.dump(ind, open(os.path.join(dove, 'fogli.json'), 'w'), indent=0); print(len(ind), 'fogli')
