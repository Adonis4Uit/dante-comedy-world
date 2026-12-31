"""Altri difetti delle illustrazioni (0.1.25): barba e baffi di Dante nei capitoli, le tre mani di Virgilio nel castello, il braccio al contrario nei cerchi, la mano in faccia del cinema.
python3 correggi25.py griglie   -> /tmp/vv/g5.png g6.png       python3 correggi25.py incolla CARTELLA_CELLE foto.jpg"""
import sys, os, json, numpy as np
from PIL import Image
import virgilio25 as V
D = {}
def add(n, f, cx, cy, l): im = Image.open(V.A + f); W, H = im.size; L = min(H, round(l * W)); D[n] = (V.A + f, max(0, min(W - L, round(cx * W - L / 2))), max(0, min(H - L, round(cy * H - L / 2))), L)
for n, x, y in (('cocito', .315, .60), ('gola', .37, .53), ('limbo', .325, .60), ('lussuria', .245, .60), ('selva', .20, .47), ('dite', .135, .50), ('avarizia', .335, .62), ('acheronte', .345, .48), ('malebolge', .545, .12)): add('d_' + n, f'hd/copertine/{n}.webp', x, y, .15)
add('castello_n', 'copertine/castello_n.webp', .705, .66, .30); add('castello_t', 'copertine/castello_t.webp', .825, .75, .33); add('castello_w', 'copertine/castello_w.webp', .875, .66, .215); add('cerchi_n', 'copertine/cerchi_n.webp', .80, .74, .26)
for n, f, x, y, L in (('cinema_k', 'pelle/sk_cinema.webp', 720, 230, 400), ('cinema_t', 'copertine/cinema_t.webp', 560, 262, 340), ('cinema_w', 'copertine/cinema_w.webp', 670, 99, 330), ('gola2', 'hd/copertine/gola.webp', 212, 146, 70), ('selva_v', 'hd/copertine/selva.webp', 400, 74, 196), ('lezione_v', 'hd/speciale/lezione.webp', 10, 22, 190), ('paradiso_v', 'hd/copertine/paradiso.webp', 150, 100, 170)): D[n] = (V.A + f, x, y, L)
G = {'g5': (['d_cocito', 'd_gola', 'd_limbo', 'd_lussuria', 'd_selva', 'd_dite', 'd_avarizia', 'd_acheronte', 'd_malebolge'], 3, 3), 'g6': (['castello_n', 'castello_t', 'castello_w', 'cerchi_n'], 3, 2), 'g7': (['cinema_k', 'cinema_t', 'cinema_w', 'gola2'], 2, 2), 'g8': (['selva_v', 'lezione_v', 'paradiso_v'], 2, 2)}  # g7 e g8 a 1022 punti per cella
if __name__ == '__main__' and sys.argv[1] == 'griglie':
    for g, (N, c, r) in G.items():
        o = Image.new('RGB', (c * 684 - 4, r * 684 - 4), (255, 255, 255))
        for i, n in enumerate(N): f, x, y, L = D[n]; o.paste(Image.open(f).convert('RGB').crop((x, y, x + L, y + L)).resize((680, 680), Image.LANCZOS), ((i % c) * 684, (i // c) * 684))
        o.save(f'/tmp/vv/{g}.png'); print(g, o.size)
# dove si può cambiare, in ogni cella (da 0 a 1): il resto resta identico al punto
DOVE = dict(d_cocito=[(.29, .47), (.46, .42), (.60, .47), (.60, .60), (.50, .70), (.36, .68), (.28, .58)], d_gola=[(.55, .37), (.80, .34), (.78, .46), (.70, .52), (.58, .53), (.53, .46)], d_limbo=[(.42, .55), (.56, .50), (.70, .55), (.72, .66), (.60, .76), (.44, .74)], d_lussuria=[(.10, .40), (.30, .18), (.60, .20), (.86, .42), (.80, .60), (.66, .64), (.56, .80), (.30, .78), (.12, .60)], d_selva=[(.28, .36), (.60, .30), (.76, .40), (.76, .58), (.30, .60)],
    castello_n=[(.42, .38), (.58, .38), (.98, .36), (.98, .80), (.64, .84), (.42, .62)], castello_t=[(.34, .44), (.62, .40), (.97, .40), (.97, .80), (.66, .94), (.50, .92), (.40, .74), (.34, .6)], castello_w=[(.52, .14), (.74, .18), (.99, .16), (.99, .44), (.80, .56), (.60, .58), (.50, .40)],
    cerchi_n=[(.06, .52), (.40, .50), (.62, .70), (.70, .78), (.60, .90), (.06, .90)], cinema_k=[(.34, .30), (.62, .30), (.66, .46), (.78, .72), (.70, .84), (.58, .82), (.36, .64), (.30, .50)], cinema_t=[(.40, .18), (.70, .18), (.74, .36), (.88, .60), (.84, .74), (.70, .74), (.50, .56), (.38, .46)], cinema_w=[(.56, .22), (.80, .22), (.84, .42), (.93, .62), (.88, .74), (.76, .72), (.60, .54), (.54, .42)], gola2=[(.45, .38), (.80, .40), (.74, .50), (.68, .64), (.46, .62)],
    selva_v=[(.42, .22), (.70, .20), (.86, .30), (.86, .60), (.70, .62), (.48, .52), (.40, .40)], lezione_v=[(.44, .36), (.76, .36), (.80, .52), (.68, .60), (.48, .56)], paradiso_v=[(.28, .24), (.56, .24), (.60, .48), (.42, .54), (.28, .46)])
# righine lasciate dal generatore accanto alla tunica: si cancellano col colore che hanno attorno (cella, zona)
PULISCI = dict(castello_n=(.572, .658, .64, .712), castello_w=(.708, .462, .775, .515))
if __name__ == '__main__' and sys.argv[1] == 'incolla':
    import cv2; sys.argv = ['x', '/tmp/niente', '/tmp/niente']
    src = open(os.path.dirname(os.path.abspath(__file__)) + '/virgilio25_incolla.py').read().split('fatti = {}')[0]; exec(src)  # ecc, sift, allinea, tinta
    CELLE, FOTO = '/tmp/v25c', '/tmp/corr.jpg'
    S = 680; fatti = {}; foto = []; pr = {}; PRIMA2 = '/tmp/arte/virgilio25/prima2'; os.makedirs(PRIMA2, exist_ok=True)
    def base(f):
        if f not in pr:
            k = PRIMA2 + '/' + os.path.relpath(f, V.A).replace('/', '_')
            if not os.path.exists(k): open(k, 'wb').write(open(f, 'rb').read())
            pr[f] = cv2.imread(k)
        return pr[f]
    def pulito(n, a):
        if n in PULISCI: x0, y0, x1, y1 = (int(v * S) for v in PULISCI[n]); z = a[y0:y1, x0:x1]; g = cv2.cvtColor(z, cv2.COLOR_BGR2GRAY); m = np.zeros((S, S), np.uint8); m[y0:y1, x0:x1] = (g < np.median(g) * .8).astype(np.uint8); a = cv2.inpaint(a, cv2.dilate(m, np.ones((7, 7), np.uint8)), 7, cv2.INPAINT_TELEA)
        return a
    def pasta(n, c):
        f, x, y, L = D[n]; o = base(f); v = cv2.resize(o[y:y + L, x:x + L], (S, S), interpolation=cv2.INTER_CUBIC); nu, k = allinea(v, pulito(n, cv2.resize(cv2.imread(c), (S, S)))); lim = np.zeros((S, S), np.uint8); cv2.fillPoly(lim, [np.int32(np.array(DOVE[n]) * S)], 1)
        d = np.abs(cv2.GaussianBlur(v, (9, 9), 0).astype(int) - cv2.GaussianBlur(nu, (9, 9), 0)).max(-1); m = ((d > 30) & (lim > 0)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((61, 61), np.uint8)); q, l, st, _ = cv2.connectedComponentsWithStats(m)
        for i in range(1, q):
            if st[i][4] < S * S * .004: m[l == i] = 0
        m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))) & cv2.dilate(lim, np.ones((9, 9), np.uint8)); m = cv2.GaussianBlur(m.astype(np.float32), (13, 13), 0); return v, tinta(nu, v, m), m, k
    def metti(f, x, y, L, n, m):
        im = fatti.get(f); im = base(f).copy() if im is None else im; z = im[y:y + L, x:x + L].astype(np.float32); nn = cv2.resize(n, (L, L), interpolation=cv2.INTER_AREA); mm = cv2.resize(m, (L, L), interpolation=cv2.INTER_AREA)[..., None]; im[y:y + L, x:x + L] = np.clip(z * (1 - mm) + nn * mm, 0, 255).astype(np.uint8); fatti[f] = im; foto.append((z.astype(np.uint8), im[y:y + L, x:x + L].copy()))
    for g, N in (('e5', G['g5'][0][:5]), ('e6', G['g6'][0]), ('e7', G['g7'][0]), ('e8', G['g8'][0])):
        for i, n in enumerate(N):
            if not os.path.exists(f'{CELLE}/{g}_{i}.webp'): continue
            if n == 'gola2': pr[D[n][0]] = fatti[D[n][0]].copy()  # sopra al ritocco di prima
            v, nu, m, k = pasta(n, f'{CELLE}/{g}_{i}.webp'); metti(*D[n][:4], nu, m); print(n, k, round(float(m.mean()), 3))
            if n == 'gola2': del pr[D[n][0]]
    for f, im in fatti.items(): cv2.imwrite(f, im, [cv2.IMWRITE_WEBP_QUALITY, 91])
    L = 330; K = 3; o = np.zeros((((len(foto) + K - 1) // K) * (L + 4), K * (2 * L + 8), 3), np.uint8)
    for i, (a, b) in enumerate(foto): X, Y = (i % K) * (2 * L + 8), (i // K) * (L + 4); o[Y:Y + L, X:X + L], o[Y:Y + L, X + L:X + 2 * L] = (cv2.resize(q, (L, L), interpolation=cv2.INTER_CUBIC) for q in (a, b))
    cv2.imwrite(FOTO, o, [cv2.IMWRITE_JPEG_QUALITY, 88])
    for f, im in fatti.items():  # i gemelli a 8 bit dei capitoli: solo i punti cambiati, coi colori che avevano già
        p8 = f.replace('/hd/', '/').replace('.webp', '.png')
        if '/hd/' not in f or not os.path.exists(p8) or 'lezione' in f: continue  # la lezione a 8 bit è un altro disegno
        k = PRIMA2 + '/' + os.path.relpath(p8, V.A).replace('/', '_'); os.path.exists(k) or open(k, 'wb').write(open(p8, 'rb').read()); a = np.array(Image.open(k).convert('RGBA')); h, w = a.shape[:2]; d = (np.abs(im.astype(int) - base(f)).max(-1) > 14).astype(np.uint8); d = cv2.resize(cv2.morphologyEx(d, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(np.float32), (w, h), interpolation=cv2.INTER_AREA) > .5
        n8 = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)[..., ::-1].astype(int); o8 = cv2.resize(base(f), (w, h), interpolation=cv2.INTER_AREA)[..., ::-1].astype(int); ys, xs = np.where(d); Y0, Y1, X0, X1 = max(0, ys.min() - 20), ys.max() + 20, max(0, xs.min() - 20), xs.max() + 20; T = o8[Y0:Y1, X0:X1].reshape(-1, 3); C8 = a[Y0:Y1, X0:X1, :3].reshape(-1, 3)
        for y, x in zip(ys, xs): q = np.argsort(np.abs(T - n8[y, x]).sum(1))[:9]; u, c = np.unique(C8[q], axis=0, return_counts=True); a[y, x, :3] = u[c.argmax()]
        Image.fromarray(a).save(p8, optimize=True); print('8 bit', os.path.basename(p8), len(ys))
if __name__ == '__main__' and sys.argv[1] == 'otto':  # i due quadri a 8 bit che sono disegni a sé: python3 correggi25.py otto CARTELLA (v8_*.png, già un punto per punto)
    from scipy import ndimage as nd
    for n, (x, y, L), zona in (('comitiva', (172, 24, 84), (.30, .22, .78, .70)), ('lezione', (48, 4, 64), (.44, .30, .86, .72))):
        p = f'{V.A}speciale/{n}.png'; a = np.array(Image.open(p).convert('RGBA')); v = a[y:y + L, x:x + L, :3].astype(int); g = np.asarray(Image.open(f'{sys.argv[2]}/v8_{n}.png').convert('RGB')).astype(int); pal = np.unique(a[..., :3].reshape(-1, 3), axis=0).astype(int); q = pal[np.abs(g[:, :, None] - pal[None, None]).sum(-1).argmin(-1)]
        m = np.abs(q - v).sum(-1) > 60; z = np.zeros((L, L), bool); x0, y0, x1, y1 = (int(t * L) for t in zona); z[y0:y1, x0:x1] = True; m = nd.binary_closing(m & z, np.ones((3, 3)), iterations=2) & z; l, k = nd.label(m); gr = nd.sum(m, l, range(k + 1)); m = np.isin(l, np.where(gr > 25)[0]) & m
        a[y:y + L, x:x + L, :3][m] = q[m]; Image.fromarray(a).save(p, optimize=True); print(n, int(m.sum()))
