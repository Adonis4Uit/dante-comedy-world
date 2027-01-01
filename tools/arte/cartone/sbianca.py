# Toglie il fondo bianco a un foglio: solo il bianco che si raggiunge da fuori, coi bordi morbidi. uso: python3 sbianca.py entra.png esce.png
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
SOGLIA = float(os.environ.get('SOGLIA', 1.2)); A = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).copy(); m = A[..., :3].min(-1).astype(int); s = A[..., :3].max(-1).astype(int) - m
if A[2, 2, 3] < 20: Image.fromarray(A).save(sys.argv[2]); print('già trasparente'); sys.exit()
bi = (m > 232) & (s < 14); l, k = nd.label(bi); b = set(np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]])) - {0}; fu = np.isin(l, list(b))
# anche i buchi grandi e piatti (fra un braccio e il corpo): bianco purissimo e uniforme
ar = nd.sum(bi, l, range(1, k + 1)); R = A[..., :3].astype(float).mean(-1); md = nd.mean(R, l, range(1, k + 1)); fondo = R[fu].mean(); va = nd.standard_deviation(R, l, range(1, k + 1)); print('fondo', round(fondo, 1), [(i + 1, int(ar[i]), round(md[i], 1), round(va[i], 2), [int(v) for v in nd.center_of_mass(l == i + 1)]) for i in range(k) if ar[i] > 1500 and i + 1 not in b][:60])
sm = nd.mean(s.astype(float), l, range(1, k + 1)); fu |= np.isin(l, [i + 1 for i in range(k) if 60 < ar[i] and sm[i] < SOGLIA and md[i] > 249]); print('buchi', [(int(ar[i]), round(float(sm[i]), 1), [int(v) for v in nd.center_of_mass(l == i + 1)]) for i in range(k) if 60 < ar[i] and sm[i] < 4 and i + 1 not in b][:30])
for v in sys.argv[3:]: y, x = map(int, v.split(',')); fu |= l == l[y, x]
d = nd.binary_dilation(fu, iterations=2); al = np.where(d, np.clip((250 - m) * 1.6, 0, 255), 255).astype('uint8'); al[fu] = 0; A[..., :3] = np.where((d & ~fu)[..., None], np.minimum(A[..., :3], 60), A[..., :3]); A[..., 3] = al; Image.fromarray(A).save(sys.argv[2])
