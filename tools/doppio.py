"""Doppia definizione: allinea i disegni HD agli sprite definitivi e li salva in assets/hd, esattamente al doppio dei punti.
Uso: python3 tools/doppio.py <foglio.png> <indice.json>   oppure   --file nome=percorso.png …"""
import json, os, sys
from PIL import Image
import numpy as np
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets'); NOMI = {'scena__chitarra2': 'scena/chitarrar', 'scena__chitarra3': 'scena/chitarraa', 'scena__chitarra1': 'scena/chitarrac'}
def dil(m, n=1):
    for _ in range(n): q = m.copy(); q[1:] |= m[:-1]; q[:-1] |= m[1:]; q[:, 1:] |= m[:, :-1]; q[:, :-1] |= m[:, 1:]; m = q
    return m
SOLO_FORMA = {'nemici/uovo0', 'nemici/draghetto0', 'sigla/pietro'}; SALTA = {'icone/fiorino'}
def uno(nome, hd):
    t = np.asarray(Image.open(f'{A}/{nome}.png').convert('RGBA')).astype(int); h, w = t.shape[:2]; U = t.repeat(2, 0).repeat(2, 1); a = np.asarray(hd.convert('RGBA')).astype(int); H, W = a.shape[:2]; best = (-9e9, 0, 0)
    ua = U[..., 3] > 0; aa = a[..., 3] > 0; bx, by = (2 * w - W) // 2, 2 * h - H
    for dy in range(by - 7, by + 6):
        for dx in range(bx - 7, bx + 8):
            x0, y0, x1, y1 = max(0, dx), max(0, dy), min(2 * w, dx + W), min(2 * h, dy + H)
            if x1 - x0 < 4 or y1 - y0 < 4: continue
            p, q = ua[y0:y1, x0:x1], aa[y0 - dy:y1 - dy, x0 - dx:x1 - dx]; both = p & q; c = np.abs(U[y0:y1, x0:x1, :3] - a[y0 - dy:y1 - dy, x0 - dx:x1 - dx, :3]).sum(-1) * (nome not in SOLO_FORMA)
            s = (both & (c < 60)).sum() * 2 - (both & (c >= 200)).sum() - (p ^ q).sum() - (aa.sum() - q.sum())
            if s > best[0]: best = (s, dx, dy)
    s, dx, dy = best; o = np.zeros((2 * h, 2 * w, 4), int); x0, y0, x1, y1 = max(0, dx), max(0, dy), min(2 * w, dx + W), min(2 * h, dy + H); o[y0:y1, x0:x1] = a[y0 - dy:y1 - dy, x0 - dx:x1 - dx]; o[o[..., 3] == 0] = 0
    # Contorno: dove lo sprite definitivo è nero e l'HD è vuoto, vicino al disegno, si mette il nero.
    vuoto = o[..., 3] == 0; nero = ua & (U[..., :3].sum(-1) == 0); m = vuoto & nero & dil(~vuoto, 2); o[m] = (0, 0, 0, 255)
    # I ritocchi di colore fatti a mano sullo sprite valgono anche qui: un colore che lì intorno non c'è diventa il più simile tra quelli che ci sono.
    for y in range(2 * h):
        for x in range(2 * w):
            if not o[y, x, 3]: continue
            z = t[max(0, y // 2 - 2):y // 2 + 3, max(0, x // 2 - 2):x // 2 + 3].reshape(-1, 4); z = z[z[:, 3] > 0]
            if not len(z): continue
            c = np.abs(z[:, :3] - o[y, x, :3]).sum(-1)
            if c.min() > 0 and not (np.abs(t[..., :3] - o[y, x, :3]).sum(-1)[t[..., 3] > 0] == 0).any(): o[y, x, :3] = z[c.argmin(), :3]
    os.makedirs(os.path.dirname(f'{A}/hd/{nome}.png'), exist_ok=True); Image.fromarray(o.astype(np.uint8)).save(f'{A}/hd/{nome}.png', optimize=True); return s / max(1, ua.sum())
if __name__ == '__main__':
    Q = []
    if sys.argv[1] == '--file':
        for k in sys.argv[2:]: n, p = k.split('='); Q.append((n, Image.open(p)))
    else:
        S = Image.open(sys.argv[1]).convert('RGBA'); D = json.load(open(sys.argv[2]))
        for k, (x, y, w, h) in D.items():
            n = NOMI.get(k, k.replace('__', '/', 1))
            if n.startswith('tagli/') or n in SALTA or not os.path.exists(f'{A}/{n}.png'): continue
            Q.append((n, S.crop((x, y, x + w, y + h))))
    R = sorted((uno(n, im), n) for n, im in Q); print(len(R), 'fatti; i peggiori:', [(n, round(s, 2)) for s, n in R[:40]])
