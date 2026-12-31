"""Le lettere tonde del 3D: prende i contorni di Lilita One (tre/dati/lilita.woff2, licenza OFL), li semplifica, li riempie di triangoli e li scrive in tre/dati/lettere.json. Si rifà solo se si cambia carattere: python3 tools/arte/lettere.py"""
import json, os, numpy as np, mapbox_earcut as ear
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tre', 'dati', ''); F = TTFont(R + 'lilita.woff2'); G = F.getGlyphSet(); C = F.getBestCmap(); U = F['head'].unitsPerEm; H = F['OS/2'].sCapHeight or 700
TESTO = "ABCDEFGHIJKLMNOPQRSTUVWXYZÀÈÉÌÒÙ0123456789!?.,:;'-+()«»…"; o = {}
def curva(a, L, n):  # quadratiche e cubiche in segmenti
    P = [np.array(a, float)] + [np.array(p, float) for p in L]; T = np.linspace(0, 1, n + 1)[1:]
    return [tuple((1 - t) ** 2 * P[0] + 2 * t * (1 - t) * P[1] + t * t * P[2]) if len(P) == 3 else tuple((1 - t) ** 3 * P[0] + 3 * t * (1 - t) ** 2 * P[1] + 3 * t * t * (1 - t) * P[2] + t ** 3 * P[3]) for t in T]
def pulisci(c):
    q = [c[0]]
    for p in c[1:]:
        if np.hypot(p[0] - q[-1][0], p[1] - q[-1][1]) > 6: q.append(p)
    if len(q) > 2 and np.hypot(q[0][0] - q[-1][0], q[0][1] - q[-1][1]) < 6: q.pop()
    i = 0
    while i < len(q) and len(q) > 4:  # via i punti in fila
        a, b, d = np.array(q[i - 1]), np.array(q[i]), np.array(q[(i + 1) % len(q)]); l = np.hypot(*(d - a)); e = abs((d - a)[0] * (b - a)[1] - (d - a)[1] * (b - a)[0]) / (l or 1)
        if e < 2.2 and np.dot(b - a, d - b) > 0: q.pop(i)
        else: i += 1
    return q
area = lambda c: sum(c[i - 1][0] * c[i][1] - c[i][0] * c[i - 1][1] for i in range(len(c))) / 2
def dentro(p, c):
    r = False
    for i in range(len(c)):
        a, b = c[i - 1], c[i]
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]: r = not r
    return r
for ch in TESTO:
    n = C.get(ord(ch))
    if not n: print('manca', ch); continue
    p = DecomposingRecordingPen(G); G[n].draw(p); K, c, q = [], [], None
    for op, a in p.value:
        if op == 'moveTo': c = [a[0]]; q = a[0]
        elif op == 'lineTo': c.append(a[0]); q = a[0]
        elif op == 'qCurveTo':
            on = list(a)
            if on[-1] is None:  # contorno fatto solo di curve: si parte a metà fra l'ultimo e il primo
                on = on[:-1]; q = ((on[-1][0] + on[0][0]) / 2, (on[-1][1] + on[0][1]) / 2); c = [q]; on.append(q); a = on
                for i in range(len(on) - 1): b = on[i]; e = on[i + 1] if i == len(on) - 2 else ((on[i][0] + on[i + 1][0]) / 2, (on[i][1] + on[i + 1][1]) / 2); c += curva(q, [b, e], 4); q = e
                continue
            for i in range(len(on) - 1): b = on[i]; e = on[i + 1] if i == len(on) - 2 else ((on[i][0] + on[i + 1][0]) / 2, (on[i][1] + on[i + 1][1]) / 2); c += curva(q, [b, e], 4); q = e
        elif op == 'curveTo': c += curva(q, a, 5); q = a[-1]
        elif op in ('closePath', 'endPath') and len(c) > 2: K.append(pulisci(c))
    K = [k for k in K if len(k) > 2]; giri = [sum(dentro(k[0], j) for j in K if j is not k) % 2 for k in K]; est = [k if area(k) > 0 else k[::-1] for k, g in zip(K, giri) if not g]; buchi = [k if area(k) < 0 else k[::-1] for k, g in zip(K, giri) if g]
    V, I, Z = [], [], []
    for e in est:
        b = [h for h in buchi if dentro(h[0], e)]; L = [e] + b; pts = np.array([p for k in L for p in k], float); ends = np.cumsum([len(k) for k in L]).astype(np.uint32); t = ear.triangulate_float64(pts, ends); b0 = len(V); I += [int(i) + b0 for i in t]; s = b0
        for k in L: Z.append([s, len(k)]); s += len(k)
        V += [tuple(p) for p in pts]
    o[ch] = {'l': round(G[n].width / H, 3), 'v': [round(float(x) / H, 3) for p in V for x in p], 'i': I, 'c': Z}
o[' '] = {'l': .32, 'v': [], 'i': [], 'c': []}; json.dump(o, open(R + 'lettere.json', 'w'), separators=(',', ':'), ensure_ascii=False); print(len(o), 'lettere', os.path.getsize(R + 'lettere.json') // 1024, 'KB', sum(len(g['i']) for g in o.values()) // 3, 'triangoli')
