# impacca.py: chiude tutti i fotogrammi (s4/) e i terreni (out/terra*.png) in fogli webp + super.json
import json, os, glob, sys, base64
import numpy as np
from PIL import Image
B = os.path.expanduser('~/s25/'); H = os.path.expanduser('~/repo/assets/hd/'); A = os.path.expanduser('~/repo/assets/'); META = json.load(open(B + 's4/meta.json')); IND = json.load(open(B + 'fogli.json')); O = B + 'pacco/'; os.makedirs(O, exist_ok=True)
Q = int(os.environ.get('Q', '82')); LATO = 2048
def misura(n):
    f = H + n + '.png'
    if os.path.exists(f): w, h = Image.open(f).size; return w * 2, h * 2
    w, h = Image.open(A + n + '.png').size; return w * 4, h * 4
def fotogrammi():
    L = []
    for n, (ox, oy, w, h) in META.items():
        if n in ('fx/onda0', 'fx/fumo0', 'fx/fumo1', 'fx/fumo2', 'fx/scintilla0', 'fx/scintilla1', 'fx/schiuma', 'fx/terra', 'fx/foglia'): continue
        fw, fh = misura(n); l, t, r, b = min(0, ox), min(0, oy), max(fw, ox + w), max(fh, oy + h); c = Image.new('RGBA', (r - l, b - t)); c.paste(Image.open(B + 's4/' + n + '.png'), (ox - l, oy - t)); L.append((n, c, -l, -t))
    return L
# ---------- terreni ----------
def sfuma(a, p, asse):
    # rende ripetibile: gli ultimi m punti si fondono con quelli subito dopo il periodo
    m = a.shape[asse] - p; a = a.astype(np.float32); idx = lambda s: tuple(s if k == asse else slice(None) for k in range(3)); k = np.linspace(0, 1, m).reshape([m if i == asse else 1 for i in range(3)])
    o = a[idx(slice(0, p))].copy(); o[idx(slice(0, m))] = a[idx(slice(p, p + m))] * (1 - k) + a[idx(slice(0, m))] * k; return o
def terreni():
    out = {}
    for f in sorted(glob.glob(B + 'out/terra*.png')):
        n = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGB'); a = np.array(im).astype(np.float32); s = im.width / 2048; fondo = np.median(a[int(748 * s):int(764 * s), :].reshape(-1, 3), axis=0)
        for k, b in enumerate(IND[n]['b']):
            x0, y0 = ((k % 2) * 1024 + 32) * s, ((k // 2) * 768 + 24) * s; w, h = 960 * s, 720 * s; q = a[max(0, int(y0 - 26)):int(y0 + h + 26), int(x0 + 12):int(x0 + w - 12)]; d = np.abs(q - fondo).max(axis=2).mean(axis=1); ys = np.nonzero(d > 26)[0]; su, giu = int(ys[0]), int(ys[-1]); q = q[su + 1:giu - 2]
            # 10.4 punti logici ogni...: il blocco e' largo 96 punti logici e alto 72
            z = 4 * 96 / (960 * s); t = Image.fromarray(q.clip(0, 255).astype(np.uint8)).resize((int(q.shape[1] * z), int(q.shape[0] * z)), Image.LANCZOS); t = np.array(t)
            cima = sfuma(t[0:64], 320, 1); muro = t[60:60 + 224]
            if muro.shape[0] < 224: muro = np.concatenate([muro, muro[::-1]], 0)[:224]
            muro = sfuma(sfuma(muro, 320, 1), 192, 0)
            # sotto la crosta c'e' ombra: cosi' la giunta col muro non si vede
            r = np.linspace(1, .62, 34).reshape(34, 1, 1); cima[30:64] = cima[30:64] * r
            # la faccia di sopra: la crosta vista di sbieco, piu' chiara davanti
            base = cima[3:13].mean(axis=0, keepdims=True) * .55 + cima[4:5] * .45; g = np.linspace(.74, 1.16, 12).reshape(12, 1, 1); faccia = base * g
            al = np.full((76, 320, 1), 255.0)
            if b == 'paradiso': lum = np.concatenate([np.zeros((12, 320)), cima.mean(axis=2)]); al = np.clip((lum - 90) * 2.2, 0, 255).reshape(76, 320, 1); al[40:] = 255; faccia = faccia * 0 + 250; 
            C = np.concatenate([np.concatenate([faccia, cima], 0), al], 2).clip(0, 255).astype(np.uint8); out[b] = (Image.fromarray(C), Image.fromarray(muro.clip(0, 255).astype(np.uint8)).convert('RGBA'))
    return out
def main():
    pezzi = fotogrammi(); T = terreni()
    for b, (c, m) in T.items(): pezzi += [('_cima_' + b, c, 0, 0), ('_muro_' + b, m, 0, 0)]
    gr = {'eroi': ('dante/', 'virgilio/', 'bea/'), 'nemici': ('nemici/',), 'boss': ('boss/',), 'scena': ('scena/',), 'terra': ('_',), 'gente': ('gemma/', 'abiti/', 'comparse/', 'ospiti/', 'celebri/')}
    ULT = set(IND['manca0']['l'] + IND['manca1']['l'])
    def g(n): return 'manca' if n in ULT or n.startswith('cosa/') else next((k for k, p in gr.items() if n.startswith(p)), 'piccoli')
    ordine = list(gr) + ['piccoli', 'manca']; pezzi += [('cosa/' + os.path.basename(f)[:-4], Image.open(f).convert('RGBA'), 0, 0) for f in sorted(glob.glob(B + 'cosa/*.png'))]; pezzi.sort(key=lambda q: (ordine.index(g(q[0])), -q[1].height, -q[1].width)); fogli = []; J = {}; x = y = alto = 0; M = None; ora = None
    for n, c, l, t in pezzi:
        w, h = c.size
        if M is None or x + w > LATO: x = 0; y += alto + 2; alto = 0
        if g(n) == 'gente' and ora != 'dopo': ora = 'dopo'; M = None; y = LATO
        if M is None or y + h > LATO: M = Image.new('RGBA', (LATO, LATO)); fogli.append(M); x = y = alto = 0
        M.paste(c, (x, y)); J[n] = [len(fogli) - 1, x, y, w, h, l, t]; x += w + 2; alto = max(alto, h)
    tot = 0
    for f in glob.glob(O + '*'): os.remove(f)
    for i, M in enumerate(fogli): b = M.getbbox(); M.crop((0, 0, LATO, min(LATO, b[3] + 2))).save(O + f's{i}.webp', quality=Q, method=6, alpha_quality=80); tot += os.path.getsize(O + f's{i}.webp')
    J = {(k.split('/')[1] if k.split('/')[0] in ('fx', 'ui', 'tiles') else k): v for k, v in J.items()}
    json.dump(J, open(O + 'super.json', 'w'), separators=(',', ':')); print(len(J), 'voci', len(fogli), 'fogli', tot // 1024, 'KB', [os.path.getsize(O + f's{i}.webp') // 1024 for i in range(len(fogli))])
main()
