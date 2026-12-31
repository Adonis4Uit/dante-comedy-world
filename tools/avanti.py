"""Prepara i personaggi del 3D Advance: prende il pacchetto uscito dal generatore (nome3a.binz) e ne aggiusta i pesi,
così vesti, toghe e capelli si muovono bene. python3 tools/avanti.py CARTELLA_GREZZI  → tre/avanti/*.binz
Il pacchetto: 4 byte lunghezza, intestazione JSON (nv, ni, lo, hi, ossa: [nome, padre, giuntura]), vertici da 28 byte, indici a 16 bit; compresso con zlib."""
import json, os, struct, sys, zlib
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); DOVE = R + '/tre/avanti/'
sm = lambda a, b, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - a) / (b - a), 0, 1))
class Modello:
    def __init__(s, f):
        r = zlib.decompress(open(f, 'rb').read()); h = struct.unpack('<I', r[:4])[0]; s.T = json.loads(r[4:4 + h]); n = s.n = s.T['nv']; s.V = np.frombuffer(r[4 + h:4 + h + n * 28], np.uint8).reshape(n, 28).copy(); s.I = r[4 + h + n * 28:]
        s.P = s.V[:, :6].copy().view('<u2').astype(float) / 65535 * (np.array(s.T['hi']) - s.T['lo']) + s.T['lo']; s.uv = s.V[:, 16:20].copy().view('<u2').astype(float) / 65535; s.J = s.V[:, 20:24].copy(); s.W = s.V[:, 24:28].astype(float) / 255; s.nomi()
    def nomi(s): s.q = {o[0]: i for i, o in enumerate(s.T['ossa'])}
    def peso(s, *chi): ids = [i for k, i in s.q.items() if any(c in k for c in chi)]; return (s.W * np.isin(s.J, ids)).sum(1)
    def sposta(s, d): # tutto il corpo, giunture comprese
        s.P += d; s.T['lo'] = [a + b for a, b in zip(s.T['lo'], d)]; s.T['hi'] = [a + b for a, b in zip(s.T['hi'], d)]
        for o in s.T['ossa']: o[2] = [round(a + b, 5) for a, b in zip(o[2], d)]
    def metti(s, v, ossa, pesi): # pesi: lista di vettori lunghi quanto v
        W = np.stack(pesi + [np.zeros(v.sum())] * (4 - len(pesi)), 1); W /= W.sum(1, keepdims=True); s.W[v] = W; s.J[v] = [s.q[o] for o in ossa] + [0] * (4 - len(ossa))
    def veste(s, su, giu, calza, forza=.62, largo=.17, no=None): # «no»: punti da non toccare (la coda di Beatrice)
        x, y, z = s.P.T; L, Q = s.T['ossa'][s.q['LeftLeg']][2], s.T['ossa'][s.q['RightLeg']][2]; via = (np.minimum(np.hypot(x - L[0], z - calza[1]), np.hypot(x - Q[0], z - calza[1])) < calza[0]) & (y < calza[2])
        v = (y > giu - .012) & (y < su) & (s.peso('Arm', 'Hand') < .3) & ~via & (True if no is None else ~no); k = (sm(su, giu + .06, y) * forza)[v]; t = sm(-largo, largo, x)[v]; s.metti(v, ['Hips', 'LeftUpLeg', 'RightUpLeg'], [1 - k, k * t, k * (1 - t)]); print('  veste', v.sum(), 'gambe dentro', (via & (y > giu)).sum())
    def salva(s, nome):
        W = np.round(s.W * 255); W[np.arange(s.n), W.argmax(1)] += 255 - W.sum(1); s.V[:, 20:24] = s.J; s.V[:, 24:28] = W.astype(np.uint8); h = json.dumps(s.T, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(DOVE + nome, 'wb').write(zlib.compress(struct.pack('<I', len(h)) + h + s.V.tobytes() + s.I, 9)); print(nome, os.path.getsize(DOVE + nome) // 1024, 'KB', len(s.T['ossa']), 'ossa')
def dante(m): m.veste(.74, .297, (.075, .045, .43))
def virgilio(m):
    x, y, z = m.P.T; H = m.T['ossa'][0][2]; m.sposta([-H[0], 0, .012 - H[2]]); x, y, z = m.P.T
    # il drappo sta sul corpo, non sul braccio
    v = (y < .97) & (abs(x) < .225) & (m.peso('Arm', 'Hand', 'Shoulder') > .02) & (y > .33); k = sm(.7, .95, y)[v]; m.metti(v, ['Hips', 'Spine02', 'Spine01'], [1 - k + .001, k * .5, k * .5]); print('  drappo', v.sum()); m.veste(.70, .325, (.07, .03, .42), .55)
def bea(m):
    H = m.T['ossa'][0][2]; m.sposta([-H[0], 0, .015 - H[2]]); x, y, z = m.P.T; c = np.asarray(Image.open(DOVE + 'bea3a_col.webp').convert('RGB')).astype(float) / 255; c = c[np.clip((m.uv[:, 1] * 2047).astype(int), 0, 2047), np.clip((m.uv[:, 0] * 2047).astype(int), 0, 2047)]
    biondo = (c[:, 0] > c[:, 2] * 1.55) & (c[:, 0] > .3) & (c[:, 1] > c[:, 0] * .5); hz = m.T['ossa'][m.q['Head']][2][2]
    coda = biondo & (((y < 1.24) & (z < hz - .1) ) | ((y >= 1.24) & (y < 1.6) & (z < hz - .135 + (y - 1.24) * .05)) | ((y >= 1.6) & (z < hz + .05)) | ((y < 1.05) & (x > .1) & (z < hz + .02) & (m.peso('Hand', 'ForeArm') < .99)))
    # niente pelle né mani: la coda sta dietro
    LL = [m.T['ossa'][m.q[k]][2] for k in ('LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot')]; gamba = np.min([np.hypot(x - l[0], z - l[2]) for l in LL], 0) < .1
    coda &= ~((y < 1.05) & (z > hz + .0)) & (y > .44) & ~(gamba & (y < .72)); 
    # sotto le spalle conta il pezzo intero: o è tutto coda, o non lo è
    _, w = np.unique(np.round(m.P, 4), axis=0, return_inverse=True); w = w.ravel(); T3 = np.frombuffer(m.I, '<u2').reshape(-1, 3).astype(int); T3 = T3[(y[T3] < 1.2).all(1)]; p = np.arange(w.max() + 1)
    while True:
        a = p[w[T3]].min(1); q = p.copy(); [np.minimum.at(q, w[T3[:, k]], a) for k in range(3)]; q = q[q]
        if (q == p).all(): break
        p = q
    pez = p[w]; giu = y < 1.2
    for k in np.unique(pez[giu]): v = giu & (pez == k); coda[v] = v.sum() > 40 and coda[v].mean() > .5
    print('  coda', coda.sum(), 'y', y[coda].min().round(2), y[coda].max().round(2), 'x', x[coda].min().round(2), x[coda].max().round(2), 'z', z[coda].min().round(2), z[coda].max().round(2))
    N = 8; ys = np.linspace(1.66, .56, N); C = []
    for i, Y in enumerate(ys): q = coda & (abs(y - Y) < .07); C.append([float(x[q].mean()), float(Y), float(z[q].mean())]); m.T['ossa'].append([f'Coda{i}', m.q['Head'], [round(k, 5) for k in C[-1]]])
    m.nomi(); f = np.clip((ys[0] - y) / (ys[0] - ys[-1]) * (N - 1), 0, N - 1); i0 = np.minimum(f.astype(int), N - 2); r = f - i0
    for i in range(N - 1): v = coda & (i0 == i); a = r[v]; te = sm(1.5, 1.68, y)[v]; m.metti(v, [f'Coda{i}', f'Coda{i + 1}', 'Head'], [(1 - a) * (1 - te) + 1e-4, a * (1 - te), te])
    # la gonna corta e i capelli davanti
    v = biondo & ~coda & (y > 1.2); m.metti(v, ['Head'], [np.ones(v.sum())]); m.veste(.93, .615, (.082, .02, .76), .8, .14, coda)
if __name__ == '__main__':
    da = sys.argv[1]
    for n, f in (('dante', dante), ('virgilio', virgilio), ('bea', bea)):
        p = f'{da}/{n}3a.binz'
        if os.path.exists(p): print(n); m = Modello(p); f(m); m.salva(f'{n}3a.binz')
