# di quanti gradi va girata una forma per guardare dritto davanti: simmetria.py forma.ply y0 y1 (che parte dell'altezza guardare, da 0 a 1). Il primo numero è lo scarto, il secondo i gradi.
import sys, numpy as np, trimesh; from scipy.spatial import cKDTree
m = trimesh.load(sys.argv[1]); v, _ = trimesh.sample.sample_surface(m, 60000, seed=1); lo, hi = m.bounds; y = (v[:, 1] - lo[1]) / (hi[1] - lo[1]); v = v[(y > float(sys.argv[2])) & (y < float(sys.argv[3]))]; R = []
for g in range(-50, 51, 2):
    a = np.radians(g); p = v @ np.array([[np.cos(a), 0, -np.sin(a)], [0, 1, 0], [np.sin(a), 0, np.cos(a)]]); f = p[p[:, 2] > np.quantile(p[:, 2], .62)]
    for s in np.arange(-.12, .121, .02): q = f.copy(); q[:, 0] -= s; k = cKDTree(q); R.append((round(float(np.minimum(k.query(q * [-1, 1, 1])[0], .06).mean()), 4), g, round(float(s), 2)))
print(sorted(R)[:6])
