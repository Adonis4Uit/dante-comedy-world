# fotografie veloci di una forma, da quattro lati: mostra.py forma.ply uscita.jpg
import sys, numpy as np, trimesh
from PIL import Image
m = trimesh.load(sys.argv[1]); L = 330; o = Image.new('RGB', (L * 4, L)); v = m.vertices - m.bounds.mean(0); v = v / np.abs(v).max() * .92; f = m.faces; ln = np.array([.4, .6, .7]); ln /= np.linalg.norm(ln)
for k, a in enumerate([0, 90, 180, 270]):
    t = np.radians(a); R = np.array([[np.cos(t), 0, np.sin(t)], [0, 1, 0], [-np.sin(t), 0, np.cos(t)]]); p = v @ R.T; P = np.stack([(p[:, 0] * .5 + .5) * L, (.5 - p[:, 1] * .5) * L, p[:, 2]], 1); T = P[f]; n = np.cross(p[f][:, 1] - p[f][:, 0], p[f][:, 2] - p[f][:, 0]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; Z = np.full((L, L), -9.); C = np.zeros((L, L), np.float32) + .15; s = .25 + .75 * np.clip(np.abs(n @ ln) if len(sys.argv) > 3 else n @ ln, 0, 1); S = 3; 
    # punti fitti sulle facce invece di riempire i triangoli: basta per guardare
    q, idx = trimesh.sample.sample_surface(trimesh.Trimesh(p, f, process=False), 500000, seed=1); X = ((q[:, 0] * .5 + .5) * L).astype(int).clip(0, L - 1); Y = ((.5 - q[:, 1] * .5) * L).astype(int).clip(0, L - 1); od = np.argsort(q[:, 2]); C[Y[od], X[od]] = s[idx[od]]; o.paste(Image.fromarray((C * 255).astype(np.uint8)), (k * L, 0))
o.save(sys.argv[2], quality=85)
