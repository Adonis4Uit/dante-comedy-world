# ritaglia.py [fogli...] : dai fogli generati (out/<foglio>.png) ai fotogrammi a 4x, con lo stesso nome degli sprite a 16 bit.
# Ogni riquadro si allinea al disegno di partenza: stessa altezza, stessa base, stesso centro. Scrive s4/<nome>.png e s4/meta.json: nome -> [ox, oy] in punti 4x rispetto all'angolo del fotogramma.
import sys, json, os, glob
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H = os.path.expanduser('~/repo/assets/hd/'); B = os.path.expanduser('~/s25/'); IND = json.load(open(B + 'fogli.json')); os.makedirs(B + 's4', exist_ok=True)
MF = B + 's4/meta.json'; META = json.load(open(MF)) if os.path.exists(MF) else {}
A = os.path.expanduser('~/repo/assets/')
def apri(n):
    if os.path.exists(H + n + '.png'): return Image.open(H + n + '.png').convert('RGBA')
    a = Image.open(A + n + '.png').convert('RGBA'); return a.resize((a.width * 2, a.height * 2), 0)
def bbox(al): ys, xs = np.nonzero(al); return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
def foglio(n):
    q = IND[n]; im = Image.open(B + 'out/' + n + '.png').convert('RGBA'); a = np.array(im); al = a[..., 3]; Hh, W = al.shape; c, r = q['col'], q['rig']; cw, ch = W / c, Hh / r; m = al > 60; lab, k = nd.label(nd.binary_dilation(m, iterations=3)); per = {}
    for i, s in enumerate(nd.find_objects(lab)):
        mm = (lab[s] == i + 1) & m[s]; ar = int(mm.sum())
        if ar < 60: continue
        ys, xs = np.nonzero(mm); b = [s[1].start + int(xs.min()), s[0].start + int(ys.min()), s[1].start + int(xs.max()) + 1, s[0].start + int(ys.max()) + 1]; x, y = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2; per.setdefault(min(r - 1, int(y / ch)) * c + min(c - 1, int(x / cw)), []).append((ar, i + 1, b))
    avvisi = []
    for i, nome in enumerate(q['l']):
        L = per.get(i)
        if not L: avvisi.append('manca ' + nome); continue
        L.sort(reverse=True); K = [t for t in L if t[0] > max(60, L[0][0] * .004)]; b = [min(t[2][0] for t in K), min(t[2][1] for t in K), max(t[2][2] for t in K), max(t[2][3] for t in K)]
        o = np.array(apri(nome))[..., 3] > 0; ob = bbox(o); ow, oh = ob[2] - ob[0], ob[3] - ob[1]; gw, gh = b[2] - b[0], b[3] - b[1]
        # scala: media tra altezza e larghezza, per non deformare
        sh, sw = oh * 2 / gh, ow * 2 / gw; s = (sh * 2 + sw) / 3 if abs(sh / sw - 1) < .35 else sh
        ids = np.array([t[1] for t in K]); reg = a[b[1]:b[3], b[0]:b[2]].copy(); keep = nd.binary_dilation(np.isin(lab[b[1]:b[3], b[0]:b[2]], ids), iterations=2); reg[~keep] = 0
        # premoltiplica per non avere bordi scuri
        f = reg.astype(np.float32); f[..., :3] *= f[..., 3:] / 255; t = Image.merge('RGBA', [Image.fromarray(f[..., j].clip(0, 255).astype(np.uint8)) for j in range(4)]); nw, nh = max(1, round(gw * s)), max(1, round(gh * s)); t = t.resize((nw, nh), Image.LANCZOS); z = np.array(t).astype(np.float32); A = z[..., 3:]; z[..., :3] = np.where(A > 0, z[..., :3] * 255 / np.maximum(A, 1), 0).clip(0, 255); t = Image.fromarray(z.astype(np.uint8))
        cx, base = (ob[0] + ob[2]) / 2 * 2, ob[3] * 2; ox, oy = round(cx - nw / 2), round(base - nh); p = B + 's4/' + nome + '.png'; os.makedirs(os.path.dirname(p), exist_ok=True); t.save(p); META[nome] = [ox, oy, nw, nh]
        if not .72 < sh / sw < 1.4: avvisi.append(f'{nome} proporzioni {sh / sw:.2f}')
    print(n, len(q['l']), '; '.join(avvisi))
for n in sys.argv[1:] or [os.path.basename(f)[:-4] for f in sorted(glob.glob(B + 'out/*.png'))]: foglio(n)
json.dump(META, open(MF, 'w')); print(len(META), 'fotogrammi', sum(v[2] * v[3] for v in META.values()) // 1000000, 'Mpx')
