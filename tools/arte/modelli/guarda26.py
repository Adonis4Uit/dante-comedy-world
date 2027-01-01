"""Foto di un modello pronto (.binz) coi suoi colori: guarda26.py nome uscita.jpg [lato] [y0 y1] [gradi,…]  (i punti di mezzo si vedono anche senza scheda grafica). OSSA=1 disegna lo scheletro, BUIO=1 usa anche le ombre cotte."""
import sys, os, json, zlib, struct, numpy as np
from PIL import Image, ImageDraw
D = os.environ.get('CASA', os.path.expanduser('~/m3/pronti/')); n = sys.argv[1]; L = int(sys.argv[3]) if len(sys.argv) > 3 else 420; G = [float(a) for a in sys.argv[6].split(',')] if len(sys.argv) > 6 else [0, 90, 180, 270]
b = zlib.decompress(open(D + n + '.binz', 'rb').read()); hl = struct.unpack('<I', b[:4])[0]; h = json.loads(b[4:4 + hl]); V = np.frombuffer(b, np.uint8, h['nv'] * 28, 4 + hl).reshape(-1, 28); I = np.frombuffer(b, '<u2', h['ni'], 4 + hl + h['nv'] * 28).reshape(-1, 3).astype(int)
lo, hi = np.array(h['lo']), np.array(h['hi']); P = V[:, :6].copy().view('<u2').reshape(-1, 3) / 65535 * (hi - lo) + lo; N = V[:, 8:11].copy().view(np.int8) / 127; U = V[:, 16:20].copy().view('<u2').reshape(-1, 2) / 65535
C = np.asarray(Image.open(D + n + '_col.webp').convert('RGB')).astype(float); O = np.asarray(Image.open(D + n + '_orm.webp').convert('RGB')).astype(float)[..., 0] / 255; y0, y1 = (float(sys.argv[4]), float(sys.argv[5])) if len(sys.argv) > 5 else (lo[1], hi[1]); S = L / (y1 - y0); W = int(min(hi[0] - lo[0], (y1 - y0) * 1.1) * S * 1.05) if os.environ.get('LARGO') is None else int(os.environ['LARGO'])
e1 = P[I[:, 1]] - P[I[:, 0]]; e2 = P[I[:, 2]] - P[I[:, 0]]; A = np.linalg.norm(np.cross(e1, e2), axis=1); my = P[I][:, :, 1]; A[(my.max(1) < y0) | (my.min(1) > y1)] = 0; rg = np.random.default_rng(1); M = int(os.environ.get('PUNTI', 2600000)); t = rg.choice(len(I), M, p=A / A.sum()); r = rg.random((M, 2)); k = r.sum(1) > 1; r[k] = 1 - r[k]; w = np.stack([1 - r.sum(1), r[:, 0], r[:, 1]], 1)[:, :, None]; X = (P[I[t]] * w).sum(1); NN = (N[I[t]] * w).sum(1); NN /= np.linalg.norm(NN, axis=1, keepdims=True) + 1e-9; uv = (U[I[t]] * w).sum(1); col = C[(uv[:, 1] * C.shape[0]).astype(int).clip(0, C.shape[0] - 1), (uv[:, 0] * C.shape[1]).astype(int).clip(0, C.shape[1] - 1)]; ao = O[(uv[:, 1] * O.shape[0]).astype(int).clip(0, O.shape[0] - 1), (uv[:, 0] * O.shape[1]).astype(int).clip(0, O.shape[1] - 1)]
out = Image.new('RGB', (W * len(G), L), (120, 130, 145)); cx = float(os.environ.get('CX', 0))
for i, g in enumerate(G):
    a = np.radians(g); R = np.array([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]]); q = X @ R.T; nn = NN @ R.T; im = np.zeros((L, W, 3)) + [120, 130, 145]; x = ((q[:, 0] - cx) * S + W / 2).astype(int); y = ((y1 - q[:, 1]) * S).astype(int); ok = (x >= 0) & (x < W) & (y >= 0) & (y < L) & (nn[:, 2] > -.15); o = np.where(ok)[0]; o = o[np.argsort(q[o, 2])]; lu = .62 + .38 * np.clip(nn @ np.array([.35, .6, .72]), 0, 1); c = col * lu[:, None] * ((.35 + .65 * ao)[:, None] if os.environ.get('BUIO') else 1); im[y[o], x[o]] = c[o]; f = Image.fromarray(im.clip(0, 255).astype(np.uint8))
    if os.environ.get('OSSA'):
        d = ImageDraw.Draw(f); J = [np.array(z[2]) @ R.T for z in h['ossa']]
        for z, j in zip(h['ossa'], J):
            p = (int((j[0] - cx) * S + W / 2), int((y1 - j[1]) * S))
            if z[1] >= 0: u = J[z[1]]; d.line([p, (int((u[0] - cx) * S + W / 2), int((y1 - u[1]) * S))], fill=(0, 255, 255), width=2)
            d.ellipse([p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3], fill=(255, 0, 255))
    out.paste(f, (W * i, 0))
out.save(sys.argv[2], quality=84)
