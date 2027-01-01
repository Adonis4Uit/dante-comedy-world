# Taglia i fogli del cartone anni '30 (fondo trasparente, griglia di disegni) e li impacca in un foglio solo.
# uso: python3 cart30.py USCITA nomi30.json CARTELLA d1 b1 v1 …   (CARTELLA contiene d1.png, b1.png…)
# In nomi30.json, per ogni foglio: col, righe, z (punti per punto), scala, nomi ("a+b" = stesso disegno a due nomi, "" = si salta, "nome#2" = secondo fotogramma che balla a tempo),
# misure {nome: [larghezza, altezza, ancora]}, alta {nome: altezza voluta}, larga {nome: larghezza voluta}, soli [nomi senza le lineette attorno].
import sys, json, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
U, NF, CA = sys.argv[1:4]; TUTTI = json.load(open(NF)); P = []
for f in sys.argv[4:]:
    N = TUTTI[f]; Z9 = int(os.environ.get('Z', N['z'])); N['scala'] *= Z9 / N['z']; N['z'] = Z9; im = Image.open(f'{CA}/{f}.png').convert('RGBA'); A = np.asarray(im).copy(); a = A[..., 3].astype(int); a = np.clip((a - 88) * 1.75, 0, 255).astype(int) if not N.get('alone') else np.where(a > 238, 255, np.where(a < 16, 0, a)); A[..., 3] = a;   # via gli aloni grigi attorno ai contorni
    H, W = a.shape; col, rig = N['col'], N['righe']; z = N['z']
    lab, k = nd.label(nd.binary_dilation(a > 70, iterations=2) if N.get('dil', 1) else a > 130); ob = nd.find_objects(lab); area = nd.sum(a > 70, lab, range(1, k + 1)); ix = [i for i in range(k) if area[i] > 60]; RGB = A[..., :3].astype(float); lum = RGB.mean(-1); sat = RGB.max(-1) - RGB.min(-1); ml, ms = nd.mean(lum, lab, range(1, k + 1)), nd.mean(sat, lab, range(1, k + 1)); ix = [i for i in ix if not (area[i] < 5000 and 42 < ml[i] < 135 and ms[i] < 60)];   # e le macchioline di sporco
    ix.sort(key=lambda i: -area[i])
    cen = lambda i: ((ob[i][1].start + ob[i][1].stop) / 2, (ob[i][0].start + ob[i][0].stop) / 2)
    # Un disegno per casella: il pezzo più grande col centro in quella casella.
    G = []
    for r in range(rig):
        for c in range(col):
            L = [i for i in ix if int(cen(i)[0] // (W / col)) == c and int(cen(i)[1] // (H / rig)) == r]; G.append(L[0] if L else None)
    V = [i for i in G if i is not None]; gr = {i: [i] for i in V}
    for i in ix:
        if i in gr: continue
        x, y = cen(i); d = lambda g: max(ob[g][1].start - x, 0, x - ob[g][1].stop) ** 2 + max(ob[g][0].start - y, 0, y - ob[g][0].stop) ** 2; c9 = G[int(y // (H / rig)) * col + int(x // (W / col))]; g = c9 if c9 is not None and d(c9) < (W / col * .3) ** 2 else min(V, key=d)
        if d(g) < (W / col * .45) ** 2: gr[g].append(i)
    for nome, g in zip(N['nomi'], G):
        if not nome: continue
        if g is None: print('vuoto', f, nome); continue
        n0 = nome.split('+')[0]; s = ob[g]; alt, lar = s[0].stop - s[0].start, s[1].stop - s[1].start; sc = min(N['quadro'][0] * z / lar, N['quadro'][1] * z / alt) if 'quadro' in N else N['alta'][n0] * z / alt if n0 in N['alta'] else N['larga'][n0] * z / lar if n0 in N.get('larga', {}) else N['scala']
        fondo = s[0].stop; tieni = [g] if n0 in N.get('soli', []) else [i for i in gr[g] if i == g or cen(i)[1] <= fondo - 4]
        # L'aureola di Beatrice è un pezzo staccato: resta sempre.
        if n0.startswith('bea/') and len(tieni) == 1: tieni += [i for i in gr[g] if i != g and area[i] > 2500 and cen(i)[1] < s[0].start + alt * .2]
        m = np.isin(lab, [i + 1 for i in tieni]); ys, xs = np.where(m & (a > 20)); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; c = A[y0:y1, x0:x1].copy(); c[..., 3] = np.where(m[y0:y1, x0:x1], c[..., 3], 0)
        mg = (lab == g + 1) & (a > 70); yy = s[0].start + int(alt * .45); q = np.where(mg[yy:s[0].stop])[1]; eroe = n0.split('/')[0] in ('dante', 'bea', 'virgilio'); ax = (q.mean() if eroe and lar < 1.5 * alt else (s[1].start + s[1].stop) / 2) - x0; piede = fondo - y0 - 2
        if N.get('specchia'): c = c[:, ::-1]; ax = c.shape[1] - ax
        # Si moltiplica per la trasparenza prima di rimpicciolire: i bordi restano puliti.
        r = Image.fromarray(c); w2, h2 = max(1, round(r.width * sc)), max(1, round(r.height * sc)); p = np.asarray(r).astype(float); al = p[..., 3:] / 255; p[..., :3] *= al; ch = [Image.fromarray(p[..., j].astype('float32'), 'F').resize((w2, h2), Image.LANCZOS) for j in range(4)]; o = np.stack([np.asarray(t) for t in ch], -1); al = np.clip(o[..., 3:], 0, 255); o[..., :3] = np.where(al > 1, o[..., :3] / np.maximum(al / 255, 1e-3), 0); o[..., 3:] = al; r = Image.fromarray(np.clip(o, 0, 255).astype('uint8'))
        P.append((nome, r, ax * sc, piede * sc, z, N['misure']))
P.sort(key=lambda t: -t[1].height); L = 2048; x = y = h = 0; J = {}; pos = []
for nome, r, *_ in P:
    if x + r.width > L: x = 0; y += h + 2; h = 0
    pos.append((x, y)); x += r.width + 2; h = max(h, r.height)
S = Image.new('RGBA', (L, y + h))
for (nome, r, ax, pi, z, M), (X, Y) in zip(P, pos):
    S.paste(r, (X, Y))
    for n in nome.split('+'):
        w, hh, an = M.get(n) or [round(r.width / z), round(pi / z), round(ax / z)]; J[n] = [X, Y, r.width, r.height, round(ax - (an + .5) * z), round(pi - hh * z), z]
S.save(U + '.webp', quality=int(os.environ.get('Q', 84)), method=6, alpha_quality=92); json.dump(J, open(U + '.json', 'w'), separators=(',', ':')); print(U, S.size, len(J))
