"""La coda di Minosse, lunga quanto serve: tubo con diciassette ossa in fila, squame disegnate dal codice (rosse sopra, placche chiare sotto). python3 tools/arte/coda.py -> tre/avanti/codaminosse*"""
import numpy as np, struct, zlib, json, os
from PIL import Image
from scipy import ndimage as nd
O = os.path.join(os.path.dirname(__file__), '../../tre/avanti/codaminosse'); W, H = 512, 1024; NO, LA, AN = 17, 18, 97
# squame a file sfalsate, più piccole verso la punta
u, v = np.meshgrid((np.arange(W) + .5) / W, (np.arange(H) + .5) / H); rng = np.random.default_rng(4); q = (v * .8 + v * v * .7) * 26; a = (u - .5) * 2; pancia = abs(a) > .72  # il centro della tela è la schiena
def file(rq, nu):
    h = np.zeros_like(u); idn = np.zeros_like(u); fatto = np.zeros(u.shape, bool)
    for d in (1, 0):  # la squama di sopra copre con la punta tonda quella della fila dopo
        r = np.floor(rq) - d; k = u * nu + (r % 2) * .5; c = np.floor(k); du = abs(k - c - .5) * 2; dv = rq - r; tip = .35 + .62 * np.sqrt(np.clip(1 - du ** 2.2, 0, 1)); fine = tip + .45; dentro = (dv < fine) & ~fatto; m = dentro if d else ~fatto; e = np.clip((fine - dv) / .3, 0, 1); al = (.35 + .65 * np.clip(dv / 1.2, 0, 1)) * (1 - (1 - e) ** 3 * .75) * (1 - du ** 6 * .5); h = np.where(m, al, h); idn = np.where(m, c * 13.7 + r * 7.3, idn); fatto |= m
    return h, idn
h, n = file(q, 15); caso = np.sin(n * 12.9898) * 43758.5; caso = caso - np.floor(caso); q2 = v * 26; t = q2 - np.floor(q2); hp = .55 + .4 * np.sin(np.clip(t * 1.06, 0, 1) * np.pi) ** .4; bordo = np.clip((abs(a) - .70) / .035, 0, 1); alt = h * (1 - bordo) + hp * bordo
scuro, chiaro = np.array([84, 12, 26.]), np.array([186, 44, 58.]); c1 = scuro + (chiaro - scuro) * (np.clip(h, 0, 1)[..., None] ** 1.25 * (.72 + .4 * caso[..., None])); c1 *= (1 - .25 * v[..., None] * 0) ; c2 = np.array([104, 58, 30.]) + (np.array([206, 146, 88.]) - np.array([104, 58, 30.])) * (np.clip((hp - .5) * 2.1, 0, 1)[..., None]); gr = nd.gaussian_filter(rng.normal(size=u.shape), 1.2, mode='wrap')[..., None] * 16; col = np.clip(c1 * (1 - bordo[..., None]) + c2 * bordo[..., None] + gr, 0, 255).astype(np.uint8)
g = nd.gaussian_filter(alt, 1.1, mode='wrap'); gx, gy = np.gradient(g, axis=1) * 7, np.gradient(g, axis=0) * 7; nn = np.dstack([-gx, -gy, np.ones_like(g)]); nn /= np.linalg.norm(nn, axis=-1, keepdims=True); orm = np.dstack([np.clip(.45 + alt * .6, 0, 1) * 255, np.full_like(g, 118) + (1 - np.clip(alt, 0, 1)) * 90, np.zeros_like(g)]).astype(np.uint8)
Image.fromarray(col).save(O + '_col.webp', quality=82, method=6); Image.fromarray((nn * 127.5 + 127.5).astype(np.uint8)).save(O + '_nor.webp', quality=82, method=6); Image.fromarray(orm).resize((256, 512)).save(O + '_orm.webp', quality=78, method=6)
# il tubo: raggio 1 alla radice (lo decide il gioco), punta a virgola
P, N, T, UV, J, Wg = [], [], [], [], [], []
for i in range(AN):
    k = i / (AN - 1); r = (1 - k) ** .72 * (1 - .12 * np.exp(-((k - .0) / .05) ** 2)) if k < 1 else 0; r = max(r, .012) if k < 1 else .0; dr = -.72 * max(1 - k, .01) ** -.28 * .13; o = k * (NO - 1); a0 = min(int(o), NO - 2); f = o - a0; f = f * f * (3 - 2 * f)
    for j in range(LA + 1):
        w = j / LA; an = (w - .5) * 2 * np.pi; x, y = np.sin(an), np.cos(an); P.append([x * r, y * r * (.92 if y < 0 else 1), k * (NO - 1)]); m = np.array([x, y, -dr]); N.append(m / np.linalg.norm(m)); T.append([np.cos(an), -np.sin(an), 0]); UV.append([w, k * .999]); J.append([a0, a0 + 1, 0, 0]); Wg.append([round((1 - f) * 255), 255 - round((1 - f) * 255), 0, 0])
I = [];
for i in range(AN - 1):
    for j in range(LA): b = i * (LA + 1) + j; c = b + LA + 1; I += [b, b + 1, c, b + 1, c + 1, c]
P, N, T, UV = map(np.array, (P, N, T, UV)); I = np.array(I); e = np.cross(P[I[1]] - P[I[0]], P[I[2]] - P[I[0]]); I = I.reshape(-1, 3)[:, ::-1].ravel() if e @ N[I[0]] < 0 else I
# verso del rilievo: la v della tela scende lungo la coda
seg = np.sign((np.cross(N, T) * [0, 0, 1]).sum(1)); lo, hi = P.min(0) - 1e-4, P.max(0) + 1e-4; n9 = len(P); V = np.zeros((n9, 28), np.uint8); V[:, :6] = np.round((P - lo) / (hi - lo) * 65535).astype('<u2').view(np.uint8).reshape(n9, 6); V[:, 8:11] = np.round(N * 127).astype(np.int8).view(np.uint8); V[:, 12:15] = np.round(T * 127).astype(np.int8).view(np.uint8); V[:, 15] = np.where(seg < 0, -127, 127).astype(np.int8).view(np.uint8); V[:, 16:20] = np.round(UV * 65535).astype('<u2').view(np.uint8).reshape(n9, 4); V[:, 20:24] = J; V[:, 24:28] = Wg
h = json.dumps({'nv': n9, 'ni': int(I.size), 'lo': lo.round(5).tolist(), 'hi': hi.round(5).tolist(), 'ossa': [['C%d' % i, i - 1, [0, 0, i]] for i in range(NO)]}, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(O + '.binz', 'wb').write(zlib.compress(struct.pack('<I', len(h)) + h + V.tobytes() + I.astype('<u2').tobytes(), 9)); print(n9, I.size // 3, {e: os.path.getsize(O + e) // 1024 for e in ('.binz', '_col.webp', '_nor.webp', '_orm.webp')})
