"""Le ali sottili escono bucate dal generatore: qui si buttano e si rifanno dal contorno del disegno di fronte, come una vela spessa pochi millimetri. ali.py forma.ply foglio.png uscita.ply limite_x(0-1 di mezza larghezza) alto_max(0-1) [spesso] [attacco_basso(0-1)]"""
import sys, numpy as np, trimesh
from PIL import Image
from scipy import ndimage as nd
from skimage import measure
def tappa(m):
    # ogni bordo aperto si chiude con un ventaglio dal suo centro
    e = np.sort(m.edges, 1); u, i, c = np.unique(e, axis=0, return_index=True, return_counts=True); b = m.edges[i[c == 1]]; nx = {}; [nx.setdefault(int(q), []).append(int(p)) for p, q in b]; V = [m.vertices]; F = [m.faces]; n = len(m.vertices); k = 0
    while nx:
        s = next(iter(nx)); g = [s]; x = nx[s].pop(); 
        if not nx[s]: del nx[s]
        while x != s and x in nx:
            g.append(x); y = nx[x].pop(); 
            if not nx[x]: del nx[x]
            x = y
        if len(g) < 3: continue
        V.append(m.vertices[g].mean(0)[None]); F.append(np.array([[g[j], g[(j + 1) % len(g)], n] for j in range(len(g))])); n += 1; k += 1  # fill_holes
    m.vertices, m.faces = np.concatenate(V), np.concatenate(F); return k
A = trimesh.load(sys.argv[1], process=False); v = np.asarray(A.vertices, float); f = np.asarray(A.faces); lx, ay = float(sys.argv[4]), float(sys.argv[5]); th = float(sys.argv[6]) if len(sys.argv) > 6 else .016
if A.volume < 0: f = f[:, ::-1]
lo, hi = v.min(0), v.max(0); cx = (lo[0] + hi[0]) / 2; hx = (hi[0] - lo[0]) / 2; hy = hi[1] - lo[1]
fo = Image.open(sys.argv[2]).convert('RGB'); c = fo.crop((0, 0, fo.size[0] // 2, fo.size[1] // 2)); a = np.asarray(c).astype(float); bg = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3)]), 0); m = np.abs(a - bg).max(-1) > 22; m = nd.binary_opening(nd.binary_closing(m, iterations=2), iterations=1); l, n = nd.label(m); m = l == 1 + np.argmax(nd.sum(m, l, range(1, n + 1))); ys, xs = np.where(m); b = [xs.min(), xs.max() + 1, ys.min(), ys.max() + 1]
sd = nd.distance_transform_edt(m) - nd.distance_transform_edt(~m); px = (hi[0] - lo[0]) / (b[1] - b[0])
w = (abs(v[:, 0] - cx) > lx * hx) & (v[:, 1] < lo[1] + ay * hy); pezzi = []
F = f[~w[f].any(1)]; corpo = trimesh.Trimesh(v, F, process=False); corpo.remove_unreferenced_vertices(); print('buchi', tappa(corpo)); pezzi.append(corpo)
for s in (-1, 1):
    q = v[w & (np.sign(v[:, 0] - cx) == s)]; r = abs(q[:, 0] - cx) / hx; B = np.linspace(lx, 1, 14); z = np.array([np.median(q[(r >= B[i]) & (r < B[i + 1]), 2]) if ((r >= B[i]) & (r < B[i + 1])).sum() > 5 else np.nan for i in range(13)]); i = np.arange(13); z = np.interp(i, i[~np.isnan(z)], z[~np.isnan(z)]); z = nd.gaussian_filter1d(z, 1.5, mode='nearest')
    X = np.linspace(lx * .84, 1.03, 150); Y = np.linspace(lo[1] - .02 * hy, lo[1] + ay * hy * 1.06, 110); st = hx * (X[1] - X[0]); Z = np.arange(z.min() - 4 * th, z.max() + 4 * th, st * .5); xx = cx + s * X * hx; PX = b[0] + (xx - lo[0]) / (hi[0] - lo[0]) * (b[1] - b[0]); PY = b[2] + (hi[1] - Y) / hy * (b[3] - b[2]); G = nd.map_coordinates(sd, np.meshgrid(PY, PX, indexing='xy'), order=1) * px if False else nd.map_coordinates(sd, [np.repeat(PY[None], len(X), 0), np.repeat(PX[:, None], len(Y), 1)], order=1) * px
    basso = lo[1] + hy * (float(sys.argv[7]) if len(sys.argv) > 7 else 0); G = np.where(X[:, None] < lx * 1.12, np.minimum(G, Y[None] - basso), G); z0 = np.interp(X, (B[1:] + B[:-1]) / 2, z); T = th * (1.5 - .7 * np.clip((X - lx) / (1 - lx), 0, 1)); V = np.minimum(np.minimum(G, .05)[:, :, None], (T[:, None] - abs(Z[None] - z0[:, None]))[:, None, :]); p, q9, _, _ = measure.marching_cubes(V, 0); p = np.stack([np.interp(p[:, 0], range(len(X)), xx), np.interp(p[:, 1], range(len(Y)), Y), np.interp(p[:, 2], range(len(Z)), Z)], 1); W = trimesh.Trimesh(p, q9, process=False); W.invert() if W.volume < 0 else None; trimesh.smoothing.filter_taubin(W, iterations=8); pezzi.append(W); print('ala', s, len(p), z.round(3).tolist())
O = trimesh.util.concatenate(pezzi); O.export(sys.argv[3]); print(O.bounds.tolist(), len(O.faces))
