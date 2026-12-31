"""Da forma scolpita (sg.py) e viste dipinte a modello per il gioco: riduce, stende la pelle, proietta i disegni, cuoce rilievo e buio, mette ossa e pesi. modello25.py scheda.json
scheda: {nome, forma, foglio, viste: {davanti: casella, dietro, sinistra, destra}, griglia: [2,2], facce, alto, tex, gira (gradi attorno a y), limiti: {vista: [da, a (parte del riquadro), u0, u1 (misura nel gioco)]} quando la sagoma del disegno non è quella della forma, salta: {vista: [[x0, x1, y0, y1, z0, z1]]} pezzi che quella vista non deve colorare, sposta: [x, y, z], ossa: [[nome, padre, [x,y,z], [x2,y2,z2], raggio], …]} con le ossa in unità del gioco"""
import sys, json, os, struct, zlib, time, numpy as np, trimesh, fast_simplification as fs, xatlas
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
S = json.load(open(sys.argv[1])); t0 = time.time(); dice = lambda *a: print(f'{time.time()-t0:5.1f}', *a, flush=True); nm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
A = trimesh.load(S['forma'], process=False); v = np.asarray(A.vertices, float); f = np.asarray(A.faces)
if A.volume < 0: f = f[:, ::-1]
g = np.radians(S.get('gira', 0)); v = v @ np.array([[np.cos(g), 0, -np.sin(g)], [0, 1, 0], [np.sin(g), 0, np.cos(g)]]); lo, hi = v.min(0), v.max(0); k = S['alto'] / (hi[1] - lo[1]); v = (v - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) * k - np.array(S.get('sposta', [0, 0, 0]), float)
H = trimesh.Trimesh(v, f, process=False); trimesh.smoothing.filter_taubin(H, iterations=6); v = np.asarray(H.vertices); hn = np.asarray(H.vertex_normals)
p, q = fs.simplify(v.astype(np.float32), f.astype(np.int32), target_count=S['facce'], agg=4); L = trimesh.Trimesh(p, q, process=True); q = np.asarray(L.faces); p = np.asarray(L.vertices); dice('ridotto', len(p), len(q))
T = S.get('tex', 1024); at = xatlas.Atlas(); at.add_mesh(p.astype(np.float32), q.astype(np.uint32), np.asarray(L.vertex_normals).astype(np.float32)); po = xatlas.PackOptions(); po.resolution = T; po.padding = 6; po.bilinear = True; at.generate(pack_options=po); m, idx, uv = at[0]; P = p[m]; I = idx.astype(int); uv = np.asarray(uv, float); dice('pelle', len(P), at.chart_count, at.utilization)
kd = cKDTree(v); _, j = kd.query(P); N = nm(hn[j])
# tangenti
e1, e2 = P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]; d1, d2 = uv[I[:, 1]] - uv[I[:, 0]], uv[I[:, 2]] - uv[I[:, 0]]; r = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]; r = np.where(abs(r) < 1e-12, 1e-12, r)[:, None]; tu = (e1 * d2[:, 1:] - e2 * d1[:, 1:]) / r; tv = (e2 * d1[:, :1] - e1 * d2[:, :1]) / r; TT = np.zeros_like(P); BB = np.zeros_like(P)
for c in range(3): np.add.at(TT, I[:, c], tu); np.add.at(BB, I[:, c], tv)
Tg = nm(TT - N * (TT * N).sum(1, keepdims=True)); seg = np.where((np.cross(N, Tg) * BB).sum(1) < 0, -1., 1.)
# ogni punto della pelle: dove sta nello spazio
mp = np.zeros((T, T), int) - 1; ba = np.zeros((T, T, 3))
for t, (a, b, c) in enumerate(uv[I] * T - .5):
    x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1; x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1; x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, T - 1), min(y1, T - 1); X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    if abs(D) < 1e-9: continue
    w0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / D; w1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / D; w2 = 1 - w0 - w1; d = np.minimum(np.minimum(w0, w1), w2); ok = d > -1e-3; Z = mp[y0:y1 + 1, x0:x1 + 1]; W = ba[y0:y1 + 1, x0:x1 + 1]; W[ok] = np.stack([w0, w1, w2], -1)[ok]; Z[ok] = t
su = mp >= 0; ti, bw = I[mp[su]], ba[su][:, :, None]; X3 = (P[ti] * bw).sum(1); LN = nm((N[ti] * bw).sum(1)); dd, j = kd.query(X3, k=4); w = 1 / (dd + 1e-5); HN = nm((hn[j] * w[..., None]).sum(1)); XH = X3; dice('punti pelle', su.sum())
# viste: profondità della forma fitta
SP, fi = trimesh.sample.sample_surface(H, 1500000, seed=2); al, re = v.min(0), v.max(0)
def scontorna(im):
    a = np.asarray(im.convert('RGBA')).astype(np.float32)
    if a[..., 3].min() < 200: return a[..., :3], a[..., 3] / 255
    c = np.median(np.concatenate([a[:6].reshape(-1, 4), a[-6:].reshape(-1, 4), a[:, :6].reshape(-1, 4)]), 0)[:3]; m = np.abs(a[..., :3] - c).max(-1) < S.get('soglia', 20); l, n = nd.label(m); b = np.unique(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]])); fo = np.isin(l, b[b > 0]); o = ~fo; l, n = nd.label(o); s = nd.sum(o, l, range(n + 1)); o = np.isin(l, np.where(s > .01 * s.max())[0][0:]) & (l > 0); return a[..., :3], o.astype(np.float32)
ASSI = {'davanti': ([1, 0, 0], [0, 0, 1]), 'dietro': ([-1, 0, 0], [0, 0, -1]), 'sinistra': ([0, 0, -1], [1, 0, 0]), 'destra': ([0, 0, 1], [-1, 0, 0]), 'sopra': None}  # asse orizzontale dello schermo, verso chi guarda
fo = Image.open(S['foglio']); GC, GR = S.get('griglia', [2, 2]); W0, H0 = fo.size; num = np.zeros((len(X3), 3)); den = np.zeros(len(X3)); R = 700
for n, ca in S['viste'].items():
    spe = isinstance(ca, str) and ca.endswith('*'); ca = int(str(ca).rstrip('*')); cel = fo.crop(((ca % GC) * W0 // GC, (ca // GC) * H0 // GR, (ca % GC + 1) * W0 // GC, (ca // GC + 1) * H0 // GR)); cel = cel.transpose(Image.FLIP_LEFT_RIGHT) if spe else cel; rgb, a = scontorna(cel); ys, xs = np.where(a > .5); bx = [xs.min(), xs.max() + 1, ys.min(), ys.max() + 1]
    dx, vo = np.array(ASSI[n][0], float), np.array(ASSI[n][1], float); U = SP @ dx; Q = SP @ vo; u0, u1 = (v @ dx).min(), (v @ dx).max(); sc = R / (S['alto'] * 1.02); w9 = int((u1 - u0) * sc) + 4; zb = np.full((int(S['alto'] * sc) + 4, w9), -9.); xi = ((U - u0) * sc).astype(int); yi = ((S['alto'] - SP[:, 1]) * sc).astype(int).clip(0, zb.shape[0] - 1); np.maximum.at(zb, (yi, xi), Q); zb = nd.maximum_filter(zb, 3)
    ux = X3 @ dx; LI = S.get('limiti', {}).get(n); xi = ((ux - u0) * sc).astype(int).clip(0, w9 - 1); yi = ((S['alto'] - X3[:, 1]) * sc).astype(int).clip(0, zb.shape[0] - 1); vis = (X3 @ vo) > zb[yi, xi] - .012 * S['alto']
    px = bx[0] + (ux - u0) / (u1 - u0) * (bx[1] - bx[0]) if not LI else (LI[0] + (ux - LI[2]) / (LI[3] - LI[2]) * (LI[1] - LI[0])) * cel.size[0]; py = bx[2] + (S['alto'] - X3[:, 1]) / S['alto'] * (bx[3] - bx[2]); dist = nd.distance_transform_edt(a > .5); b9 = nd.map_coordinates(dist, [py, px], order=1); col = np.stack([nd.map_coordinates(rgb[..., c], [py, px], order=1) for c in range(3)], -1); no = np.clip((HN * .6 + LN * .4) @ vo, 0, 1); we = vis * no ** 3.2 * np.clip(b9 / 7 - .25, 0, 1) * S.get('pesi', {}).get(n, 1)
    for x0, x1, y0, y1, z0, z1 in S.get('salta', {}).get(n, []): we = we * ~((X3[:, 0] > x0) & (X3[:, 0] < x1) & (X3[:, 1] > y0) & (X3[:, 1] < y1) & (X3[:, 2] > z0) & (X3[:, 2] < z1))
    num += col * we[:, None]; den += we; dice('vista', n, bx, round((bx[1] - bx[0]) / (bx[3] - bx[2]), 3), 'forma', round((u1 - u0) / S['alto'], 3), round(vis.mean(), 2))
buoni = den > .035; C = np.where(buoni[:, None], num / np.maximum(den, 1e-6)[:, None], 0); k2 = cKDTree(X3[buoni][::3]); dd, j = k2.query(X3[~buoni], k=12); w = 1 / (dd + 1e-3) ** 2; C[~buoni] = (C[buoni][::3][j] * w[..., None]).sum(1) / w.sum(1, keepdims=True); dice('coperto', round(buoni.mean(), 3))
# il buio negli angoli, guardando da tante parti
rng = np.random.default_rng(1); dirs = nm(rng.normal(size=(72, 3))); ao = np.zeros(len(X3)); aw = np.zeros(len(X3)); s2 = SP[::3]; R2 = 190 / S['alto']
for d in dirs:
    a = nm(np.cross(d, [0, 1, .01])); b = np.cross(a, d); U, Vv, Q = s2 @ a, s2 @ b, s2 @ d; u0, v0 = U.min(), Vv.min(); zb = np.full((int((Vv.max() - v0) * R2) + 3, int((U.max() - u0) * R2) + 3), -99.); np.maximum.at(zb, (((Vv - v0) * R2).astype(int), ((U - u0) * R2).astype(int)), Q); c = np.clip(HN @ d, 0, 1); xi = ((X3 @ a - u0) * R2).astype(int).clip(0, zb.shape[1] - 1); yi = ((X3 @ b - v0) * R2).astype(int).clip(0, zb.shape[0] - 1); vis = (X3 + HN * .012 * S['alto']) @ d > zb[yi, xi] - .02 * S['alto']; ao += vis * c; aw += c
ao = np.clip(ao / np.maximum(aw, 1e-3), 0, 1) ** .9; dice('buio')
def tela(val, base): o = np.zeros((T, T, val.shape[1])) + base; o[su] = val; ix = nd.distance_transform_edt(~su, return_distances=False, return_indices=True); return o[ix[0], ix[1]]
col = tela(C, 0); col = np.clip(col, 0, 255).astype(np.uint8); tn = nm((Tg[ti] * bw).sum(1)); tn = nm(tn - LN * (tn * LN).sum(1, keepdims=True)); bn = np.cross(LN, tn) * seg[ti[:, 0]][:, None]; nt = nm(np.stack([(HN * tn).sum(1), (HN * bn).sum(1), np.maximum((HN * LN).sum(1), .15)], -1)); nor = np.clip(tela(nt, 0) * 127.5 + 127.5, 0, 255).astype(np.uint8)
ru = S.get('ruvido', .62); lum = col.mean(-1) / 255; orm = np.dstack([tela(ao[:, None], 1)[..., 0] * 255, np.full((T, T), ru * 255), np.zeros((T, T))]).astype(np.uint8); O = os.path.expanduser('~/m3/pronti/'); os.makedirs(O, exist_ok=True); n = S['nome']; Image.fromarray(col).save(O + n + '_col.webp', quality=84, method=6); Image.fromarray(nor).resize((T // 2, T // 2), Image.LANCZOS).save(O + n + '_nor.webp', quality=86, method=6); Image.fromarray(orm).resize((T // 4, T // 4), Image.LANCZOS).save(O + n + '_orm.webp', quality=80, method=6)
# ossa e pesi: ogni osso è una capsula; si sceglie la più vicina in proporzione, poi si ammorbidisce lungo la superficie
OS = S['ossa']; D = np.zeros((len(P), len(OS)))
for i, o in enumerate(OS):
    a, b, ra = np.array(o[2], float), np.array(o[3], float), o[4]; ab = b - a; h = np.clip(((P - a) @ ab) / max(ab @ ab, 1e-9), 0, 1); D[:, i] = np.linalg.norm(P - a - h[:, None] * ab, axis=1) / ra
W = np.exp(-S.get('duro', 5) * (D - D.min(1, keepdims=True))); W[W < .02] = 0; W /= W.sum(1, keepdims=True); _, uni = np.unique(np.round(P, 5), axis=0, return_inverse=True); uni = uni.ravel(); nu = uni.max() + 1; WU = np.zeros((nu, len(OS))); np.add.at(WU, uni, W); WU /= WU.sum(1, keepdims=True); E = np.unique(np.sort(np.concatenate([uni[I[:, [0, 1]]], uni[I[:, [1, 2]]], uni[I[:, [2, 0]]]]), 1), axis=0); gr = np.zeros(nu); np.add.at(gr, E.ravel(), 1)
for _ in range(S.get('morbido', 3)): X = np.zeros_like(WU); np.add.at(X, E[:, 0], WU[E[:, 1]]); np.add.at(X, E[:, 1], WU[E[:, 0]]); WU = WU * .5 + X / gr[:, None] * .5
W = WU[uni]; J = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, J, 1); w4 /= w4.sum(1, keepdims=True); w8 = np.round(w4 * 255); w8[:, 0] += 255 - w8.sum(1)
lo, hi = P.min(0) - 1e-4, P.max(0) + 1e-4; n9 = len(P); V = np.zeros((n9, 28), np.uint8); V[:, :6] = np.round((P - lo) / (hi - lo) * 65535).astype('<u2').view(np.uint8).reshape(n9, 6); V[:, 8:11] = np.round(N * 127).astype(np.int8).view(np.uint8); V[:, 12:15] = np.round(Tg * 127).astype(np.int8).view(np.uint8); V[:, 15] = np.where(seg < 0, -127, 127).astype(np.int8).view(np.uint8); V[:, 16:20] = np.round(np.clip(uv, 0, 1) * 65535).astype('<u2').view(np.uint8).reshape(n9, 4); V[:, 20:20 + J.shape[1]] = J; V[:, 24:24 + J.shape[1]] = w8
h = json.dumps({'nv': n9, 'ni': int(I.size), 'lo': lo.round(5).tolist(), 'hi': hi.round(5).tolist(), 'ossa': [[o[0], -1 if o[1] is None else [z[0] for z in OS].index(o[1]), [round(float(c), 5) for c in o[2]]] for o in OS]}, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(O + n + '.binz', 'wb').write(zlib.compress(struct.pack('<I', len(h)) + h + V.tobytes() + I.astype('<u2').tobytes(), 9)); dice('fatto', {e: os.path.getsize(O + n + e) // 1024 for e in ('.binz', '_col.webp', '_nor.webp', '_orm.webp')}, P.min(0).round(3).tolist(), P.max(0).round(3).tolist())
