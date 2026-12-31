# Chiude i pezzi del personaggio su misura (0.1.24): corpi, teste, cappelli, cose sul viso, coda. Prima corpi24.py e teste24.py.
# python3 tools/arte/eroe24.py CARTELLA_FOGLI CARTELLA_USCITA   -> assets/eroe/*.webp + pezzi.json ; poi python3 tools/eroe.py fa museo/personaggio.js
# Unità delle teste: 1 = raggio della palla che nei corpi sta al posto della testa, origine = centro della palla.
import sys, os, json, pickle, math, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
A, U = sys.argv[1], sys.argv[2]; sys.path.insert(0, os.path.dirname(__file__)); R = os.path.join(os.path.dirname(__file__), '../../'); OUT = R + 'assets/eroe/'; os.makedirs(OUT, exist_ok=True)
sys.argv = ['', A, U]
from teste24 import hsv, zone, premul
C = pickle.load(open(U + '/corpi.pkl', 'rb')); D = json.load(open(U + '/corpi.json')); O = pickle.load(open(U + '/teste.pkl', 'rb'))
S = json.load(open(R + 'assets/super/super.json')); FG = {}
def sup(k): s = S[k]; im = FG.setdefault(s[0], Image.open(f'{R}assets/super/s{s[0]}.webp').convert('RGBA')); return np.array(im.crop((s[1], s[2], s[1] + s[3], s[2] + s[4])))
# ---------- cinque pose di Virgilio rifatte dagli sprite di prima (il generatore non le vuole fare) ----------
for n, cx, cy, r in (('nuota0', 97, 32, 27), ('nuota1', 97, 22, 27), ('nuota2', 97, 27, 27), ('nuota3', 97, 31, 27), ('svenuto', 29, 32, 29)):
    k = 'virgilio/' + n; a = sup(k).copy(); H, s, v = hsv(a); YY, XX = np.mgrid[0:a.shape[0], 0:a.shape[1]]; d = np.hypot(XX - cx, YY - cy); sv = n == 'svenuto'
    capo = d < r if not sv else (d < r + 1) & ~((YY > 50) & (XX > 22)); capo |= (d < r + 8) & (YY < cy + (6 if not sv else 20)) & (XX < cx + 30) & ~((XX > cx + 20) & (YY > cy + 16)); 
    if not sv: capo |= (XX > cx + 8) & (XX < cx + 27) & (YY > cy - 8) & (YY < cy + 17)
    a[capo] = 0; z = np.zeros(d.shape, 'uint8'); p = a[..., 3] > 30; pelle = p & (H > 8) & (H < 34) & (s > .36); piedi = (XX < 20) if not sv else (XX > 106); z[p & (s <= .36) & (v > .2)] = 2; z[pelle] = 1; z[p & piedi & (v < .52)] = 3
    if not sv: z[p & (XX > 130)] = 0; z[p & (XX > 122) & (XX < 140) & (YY < 52) & (H > 8) & (H < 30) & (s > .36) & (v > .45)] = 1
    z[p & (H > 33) & (H < 52) & (s > .55) & (v > .35)] = 0; q = Image.fromarray(z).filter(__import__('PIL.ImageFilter', fromlist=['x']).ModeFilter(3)); z = np.where(z == 0, 0, np.array(q)); l = (a[..., :3].max(-1).astype(np.float32) + a[..., :3].min(-1)) / 2
    for g in (1, 2, 3):
        q = z == g
        if q.any(): vv = (l[q] / np.percentile(l[q], 60) * 127).clip(0, 255).astype('uint8'); a[q, 0] = a[q, 1] = a[q, 2] = vv
    C[k] = (a, np.stack([(z == g) * 255 for g in (1, 2, 3)], -1).astype('uint8')); E = S[k]; D[k] = dict(x=0, y=0, w=a.shape[1], h=a.shape[0], c=[cx, cy, r])
# ---------- inclinazione della testa, faccia (0 calma, 1 urlo, 2 occhi chiusi), verso ----------
ANG = {'dante': dict(aereo=-3, affondo=3, balla0=-5, cade=-8, colpito=-16, guardasu=-34, martello1=16, miradiag0=-20, miradiag1=-20, miragiu=36, mirasu0=-34, mirasu1=-34, orecchie=8, scrive=12, strappa=6, svenuto=-84, zaino=16, abbassa=6, gallina1=-5, occhi=-4, nuota0=-4, nuota1=-4, nuota2=-4, nuota3=-4),
'bea': dict(abbassa=5, alza=-9, alzainf=-9, asta1=-10, balla0=-6, colpito=-4, duello1=-12, elettrica=-9, gira=30, guardasu=-34, infernale=-5, infernale2=4, miradiag0=-20, miradiag1=-20, miragiu=36, mirasu0=-34, mirasu1=-34, nuota0=4, nuota1=4, nuota2=4, nuota3=4, occhi=-4, passo0=-6, passo2=-6, scuote0=32, scuote1=-16, sfreccia=8, strimpella=6, tuffo=-46, vola0=5, vola1=5, vittoria=-9, piega=9, spinge=5),
'virgilio': dict(abbassa=10, colpito=-18, guarda=-12, guardasu=-34, miradiag0=-18, miradiag1=-18, miragiu=32, mirasu0=-34, mirasu1=-34, passo0=6, passo1=6, passo2=6, passo3=6, sbadiglia=-6, schifo=6, svenuto=18, vergogna=12, picnic=-6, tira=4, nuota0=3, nuota1=3, nuota2=3, nuota3=3, balla0=-3)}
URLA = {'dante': 'colpito cade occhi orecchie martello0 gallina1 impreca passo0 passo2 miragiu', 'bea': 'alza alzainf asta1 colpito elettrica duello1 infernale occhi passo0 passo2 scuote1 vittoria tuffo', 'virgilio': 'colpito megafono occhi tira'}
CHIUSI = {'dante': 'svenuto balla1 naso passo1 passo3 martello1', 'bea': 'gira scuote0 balla0', 'virgilio': 'svenuto vergogna schifo sbadiglia'}
RAG = {e: float(np.median([D[k]['c'][2] for k in D if k.startswith(e + '/')])) for e in ANG}; print('raggi', RAG); POSE = {}
for k in D:
    e, n = k.split('/'); cx, cy, r = D[k]['c']; ra = RAG[e]; th = ANG[e].get(n, 0) * math.pi / 180; m = r - ra  # stessa testa in ogni posa: il mento resta dove poggiava
    POSE[k] = [round(cx - math.sin(th) * m * .9, 1), round(cy + math.cos(th) * m * .9, 1), ANG[e].get(n, 0), 1 if n in URLA[e].split() else 2 if n in CHIUSI[e].split() else 0, -1 if k == 'bea/balla1' else 1]
# ---------- teste ----------
# misure in frazioni del disegno calmo: L R T B del cranio (senza naso, orecchie lunghe, corna), occhi (centro x, y, distanza), naso (punta), bocca
ANC = dict(dante=(0, .86, .02, .945, .77, .48, .175, .955, .68, .74, .785), spettinato=(.04, .855, .05, .98, .755, .5, .173, .97, .705, .72, .76), virgilio=(.03, .90, .03, .99, .75, .5, .18, .97, .64, .81, .75), bea=(.21, .86, .03, .98, .715, .52, .175, .82, .63, .76, .765), saggio=(.05, .88, .02, .76, .76, .32, .19, .97, .42, .815, .535), cavaliere=(.04, .84, .04, .97, .725, .49, .16, .965, .64, .775, .735), mimo=(0, .87, .02, .985, .71, .475, .2, .97, .58, .77, .785), burattino=(0, .70, .03, .98, .58, .49, .14, .965, .59, .575, .825),
pulcinella=(.09, .77, .02, .975, .64, .49, .17, .945, .68, .68, .83), scheletro=(0, .95, .02, .975, .71, .405, .27, .78, .51, .70, .735), robot=(.12, .95, .11, .98, .74, .46, .28, .745, .59, .745, .8), fantasma=(.08, .92, .02, .97, .71, .30, .2, .80, .43, .71, .51), pecora=(0, .93, .02, .95, .75, .52, .165, .96, .695, .785, .825), gufo=(.03, .98, .16, .98, .69, .58, .32, .735, .72, .735, .8), pinguino=(0, .87, .02, .985, .715, .435, .24, .965, .59, .79, .69), diavolo=(.10, .96, .16, .985, .75, .57, .26, .905, .67, .73, .85),
volpe=(.02, .82, .24, .98, .68, .56, .215, .925, .71, .685, .825), gatto=(.02, .93, .13, .98, .665, .49, .25, .757, .575, .77, .70), toro=(.07, .88, .14, .98, .67, .555, .18, .84, .72, .75, .88), medusa=(.2, .82, .2, .985, .68, .635, .21, .79, .72, .69, .855), ragazza=(.04, .93, .02, .95, .72, .49, .21, .855, .615, .73, .745), ragazzo=(.04, .85, .10, .98, .70, .577, .2, .88, .68, .70, .815), riccia=(.08, .86, .02, .92, .705, .508, .167, .83, .62, .717, .745), afro=(.02, .90, .02, .98, .73, .57, .183, .89, .68, .733, .81),
nonna=(.05, .97, .14, .98, .76, .512, .24, .807, .62, .73, .77), punk=(.03, .78, .02, .97, .61, .572, .195, .735, .68, .63, .79), principessa=(.04, .92, .06, .815, .715, .472, .225, .82, .58, .73, .668), rana=(.02, .97, .16, .98, .61, .262, .387, .73, .40, .63, .53))
PROF = dict(fantasma=.03, medusa=.10, gufo=.12, rana=.0, afro=.12, riccia=.16, toro=.10, diavolo=.14, volpe=.10, gatto=.10) # quanto scende il cappello (di serie .2)
MT = {}
for g in (1, 2, 4): v = np.concatenate([((a[..., :3].max(-1).astype(int) + a[..., :3].min(-1)) / 2)[z == g] for (n, i), (a, z) in O.items() if i == 0]); MT[g] = float(np.percentile(v, 56))
print('luce delle teste', MT); PEZZI, TESTE = {}, {}
for n, q in ANC.items():
    if (n, 0) not in O: print('manca la testa', n); continue
    L, Rr, T, B, ex, ey, ew, nx, ny, mx, my = q; a0 = O[n, 0][0]; h0, w0 = a0.shape[:2]; s = 2.06 / ((B - T) * h0 * .6 + (Rr - L) * w0 * .4); cx, cy = (L + Rr) / 2 * w0, (T + B) / 2 * h0; p = lambda x, y: [round((x * w0 - cx) * s, 3), round((y * h0 - cy) * s, 3)]; pr = PROF.get(n, .2)
    TESTE[n] = dict(p=pr, f=[], o=[p(ex - ew / 2, ey), p(ex + ew / 2, ey - .01)], n=p(nx, ny), b=p(mx, my), c=[p(L + .01, T + (B - T) * (pr + .16)), p(Rr - .02, T + (B - T) * pr)], t=[round((L * w0 - cx) * s, 3), round((T * h0 - cy) * s, 3), round((Rr * w0 - cx) * s, 3), round((B * h0 - cy) * s, 3)])
    for i in range(3):
        a, z = O[n, i][0].copy(), O[n, i][1]; dx = dy = 0
        if i: # le altre due facce si allineano alla prima guardando la nuca e l'orecchio
            G = lambda im: np.pad(im[..., :3].astype(np.float32) * (im[..., 3:] / 255.) + 90 * (1 - im[..., 3:] / 255.), ((30, 60), (30, 60), (0, 0)), constant_values=90); P0, P1 = G(a0), G(a); hh, ww = int(h0 * .62), int(w0 * .42); rif = P0[30:30 + hh, 30:30 + ww]; best = (1e18,)
            for yy in range(-24, 25, 2):
                for xx in range(-24, 25, 2):
                    e = np.abs(P1[30 + yy:30 + yy + hh:2, 30 + xx:30 + xx + ww:2] - rif[::2, ::2]).mean()
                    if e < best[0]: best = (e, xx, yy)
            dx, dy = best[1], best[2]
        l = (a[..., :3].max(-1).astype(np.float32) + a[..., :3].min(-1)) / 2
        for g, m in MT.items(): qz = z == g; v = (l[qz] / m * 127).clip(0, 255).astype('uint8'); a[qz, 0] = a[qz, 1] = a[qz, 2] = v
        k = s * 60 # 60 punti per raggio: 8 per punto di gioco
        w, h = max(1, round(a.shape[1] * k)), max(1, round(a.shape[0] * k)); t = premul(a, (w, h)); al = np.maximum(t[..., 3:], 1); M = np.stack([np.array(Image.fromarray((z == g).astype(np.float32) * a[..., 3]).resize((w, h), Image.LANCZOS)) for g in (1, 2, 4)], -1).clip(0, 255) / al * 255
        PEZZI[f'{n}{i}'] = (t.round().astype('uint8'), M.clip(0, 255).round().astype('uint8')); TESTE[n]['f'].append([round((-cx - dx) * s, 3), round((-cy - dy) * s, 3), round(w / 60, 3), round(h / 60, 3)])
# ---------- cappelli, viso, coda ----------
def cose(f, c=4, r=3):
    im = Image.open(f'{A}/{f}.webp').convert('RGBA'); F = np.array(im); al = F[..., 3]; lab, n = nd.label(nd.binary_dilation(al > 60, iterations=3)); I = range(1, n + 1); cm = nd.center_of_mass(al > 60, lab, I); pe = nd.sum(al > 60, lab, I); L = []
    for i in range(c * r):
        ids = [q + 1 for q in range(n) if pe[q] > 30 and int(min(r - 1, cm[q][0] / im.height * r)) * c + int(min(c - 1, cm[q][1] / im.width * c)) == i]; m = np.isin(lab, ids); ys, xs = np.nonzero(m & (al > 60)); x0, y0, x1, y1 = max(0, xs.min() - 2), max(0, ys.min() - 2), xs.max() + 3, ys.max() + 3; a = F[y0:y1, x0:x1].copy(); a[~m[y0:y1, x0:x1]] = 0; L.append(a)
    return L
# nome, estremi dell'apertura (nuca, fronte), contorno del buio dentro il cappello (va dietro la testa), modo
CAP = [[('cowboy', (.19, .9), (.83, .72), [(.19, .93), (.215, .85), (.3, .775), (.4, .715), (.5, .69), (.62, .685), (.72, .705), (.83, .72), (.8, .75), (.6, .83), (.4, .89), (.25, .925)]), ('cilindro', (.17, .93), (.79, .78), [(.165, .97), (.185, .88), (.27, .815), (.4, .755), (.55, .725), (.68, .73), (.78, .765), (.72, .82), (.5, .88), (.3, .955), (.18, .975)]), ('corona', (.15, .92), (.92, .77), [(.16, .985), (.17, .91), (.25, .855), (.4, .785), (.6, .742), (.8, .73), (.905, .745), (.905, .79), (.7, .875), (.45, .955), (.2, .99)]), ('mago', (.15, .92), (.88, .73), [(.075, .97), (.15, .895), (.3, .805), (.5, .705), (.7, .635), (.85, .615), (.95, .655), (.94, .73), (.86, .80), (.65, .84), (.4, .9), (.15, .98)]), ('pirata', (.28, .92), (.92, .81), [(.33, .98), (.36, .9), (.45, .8), (.58, .735), (.72, .715), (.84, .74), (.9, .8), (.9, .86), (.75, .87), (.55, .9), (.42, .96)]), ('elica', (.06, .9), (.97, .77), [(.12, .965), (.155, .89), (.3, .79), (.5, .725), (.7, .7), (.88, .715), (.945, .77), (.92, .84), (.75, .865), (.5, .88), (.3, .92), (.15, .97)]),
('cuoco', (.25, .9), (.89, .77), [(.3, .965), (.35, .865), (.45, .785), (.58, .73), (.7, .71), (.82, .725), (.87, .77), (.84, .815), (.65, .865), (.45, .93), (.33, .975)]), ('cresta', (.17, .92), (.79, .68), [(.21, .97), (.24, .875), (.33, .765), (.45, .685), (.58, .645), (.68, .655), (.755, .69), (.7, .73), (.55, .75), (.4, .81), (.28, .91)]), ('fiocco', (.16, .74), (.92, .64), [(.29, .81), (.33, .695), (.4, .615), (.47, .553), (.55, .548), (.65, .553), (.72, .598), (.8, .66), (.7, .672), (.55, .662), (.42, .695), (.33, .77)]), ('paglia', (.13, .87), (.89, .58), [(.145, .89), (.18, .785), (.28, .655), (.42, .555), (.58, .5), (.72, .49), (.84, .515), (.88, .58), (.85, .665), (.7, .68), (.5, .75), (.3, .88), (.2, .93)]), ('natale', (.25, .82), (.96, .62), [(.31, .9), (.35, .805), (.45, .705), (.58, .615), (.72, .56), (.85, .55), (.94, .59), (.93, .67), (.8, .685), (.6, .72), (.45, .81), (.33, .91)]), ('guardia', (.12, .92), (.86, .72), [(.15, .985), (.165, .88), (.24, .795), (.33, .755), (.45, .795), (.62, .83), (.6, .86), (.4, .87), (.3, .92), (.2, 1)])],
[('cono', (.08, .93), (.97, .7), [(.11, .98), (.13, .895), (.25, .795), (.45, .705), (.65, .66), (.85, .655), (.935, .685), (.93, .735), (.75, .83), (.5, .91), (.2, .99)]), ('alloro', (.05, .8), (.95, .62), None), ('corna', (.03, .78), (.9, .72), None), ('basco', (.2, .94), (.96, .56), [(.23, .99), (.26, .895), (.36, .775), (.5, .655), (.65, .565), (.8, .515), (.9, .505), (.948, .54), (.93, .61), (.75, .69), (.55, .79), (.38, .94), (.28, .99)]), ('turbante', (.17, .93), (.95, .72), [(.25, .96), (.28, .875), (.4, .745), (.52, .645), (.65, .595), (.78, .615), (.86, .685), (.885, .77), (.8, .81), (.6, .81), (.45, .83), (.33, .91)]), ('elmo', (.14, .92), (.91, .8), [(.165, .965), (.19, .895), (.3, .795), (.45, .725), (.62, .705), (.78, .725), (.885, .785), (.85, .84), (.7, .86), (.5, .88), (.3, .94), (.2, .975)]), ('coniglio', (.13, .84), (.83, .8), None), ('secchio', (.05, .75), (.97, .55), [(.06, .8), (.1, .715), (.3, .605), (.5, .545), (.7, .51), (.9, .495), (.965, .53), (.93, .59), (.7, .67), (.4, .75), (.12, .81)]), ('cuffie', (.22, .76), (.85, .7), 'cuffie'), ('astronauta', (.1, .5), (.9, .5), None), ('aureola', (0, .5), (1, .5), None), ('pentola', (.02, .92), (.89, .68), [(.03, .975), (.05, .915), (.2, .785), (.4, .695), (.6, .65), (.8, .64), (.87, .67), (.84, .74), (.6, .83), (.35, .915), (.1, .99)])]]
COSE = {}
def riponi(nome, a, k): w, h = max(1, round(a.shape[1] * k)), max(1, round(a.shape[0] * k)); PEZZI[nome] = (premul(a, (w, h)).round().astype('uint8'), None)
for f, lista in zip(('c0', 'c1'), CAP):
    for a, (n, e1, e2, buio) in zip(cose(f), lista):
        h, w = a.shape[:2]; die = np.zeros((h, w), bool); K = 150 / w
        if buio == 'cuffie': YY, XX = np.mgrid[0:h, 0:w]; die = (XX > w * .58) & (YY > h * .4)
        elif buio: # il bordo di sotto del buio si allarga: il suo contorno non deve restare come una riga sulla faccia
            jm = max(range(len(buio)), key=lambda j: buio[j][0]); buio = [(x, y if j <= jm else y + .06) for j, (x, y) in enumerate(buio)] + [(buio[0][0] - .02, buio[0][1] + .05)]; m = Image.new('L', (w, h)); ImageDraw.Draw(m).polygon([(x * w, y * h) for x, y in buio], fill=255); die = np.array(m) > 0
        if n == 'secchio': die &= hsv(a)[2] < .34; die = nd.binary_opening(die, iterations=1)
        ava = a.copy(); ava[die] = 0
        if n == 'secchio': # il manico davanti agli occhi non si può vedere: via tutto quello che sta sotto l'orlo
            YY, XX = np.mgrid[0:h, 0:w]; ava[YY / h > np.interp(XX / w, [0, .05, .1, .2, .3, .4, .5, .6, .8, .92, .95, 1], [.84, .82, .69, .64, .592, .556, .53, .512, .502, .54, .605, .62])] = 0
        riponi('c_' + n, ava, K)
        if die.any(): d_ = a.copy(); d_[~nd.binary_dilation(die, iterations=2)] = 0; riponi('d_' + n, d_, K)
        COSE['c_' + n] = dict(a=[round(e1[0], 3), round(e1[1], 3)], b=[round(e2[0], 3), round(e2[1], 3)], r=round(h / w, 4), d=1 if die.any() else 0)
VIS = [('sole', 'occhi', (.555, .5), (.89, .47)), ('visore', 'occhi', (.60, .49), (.91, .46)), ('baffi', 'baffi', (.60, .42), 2.7), ('barba', 'bocca', (.66, .27), 3.3), ('benda', 'occhio', (.755, .57), 4.1), ('monocolo', 'occhio', (.68, .33), 2.0), ('naso', 'naso', (.5, .5), 1.15), ('bandana', 'baffi', (.74, .30), 4.5), ('maschera', 'occhi', (.5, .51), (.91, .5)), ('tondi', 'occhi', (.53, .5), (.865, .47)), ('cuori', 'occhi', (.51, .42), (.845, .42)), ('pipa', 'bocca', (.03, .47), 2.4)]
for a, (n, modo, p1, p2) in zip(cose('v0'), VIS): riponi('v_' + n, a, 150 / a.shape[1]); COSE['v_' + n] = dict(m=modo, a=p1, b=p2, r=round(a.shape[0] / a.shape[1], 4))
if os.path.exists(f'{A}/coda.webp'):
    for i, a in enumerate(cose('coda', 2, 2)):
        z = zone(a, False); l = (a[..., :3].max(-1).astype(np.float32) + a[..., :3].min(-1)) / 2; q = z == 4; a[q, 0] = a[q, 1] = a[q, 2] = (l[q] / np.percentile(l[q], 56) * 127).clip(0, 255).astype('uint8'); k = 170 / max(a.shape[:2]); w, h = round(a.shape[1] * k), round(a.shape[0] * k); t = premul(a, (w, h)); M = np.array(Image.fromarray(q.astype(np.float32) * a[..., 3]).resize((w, h), Image.LANCZOS)).clip(0, 255) / np.maximum(t[..., 3], 1) * 255; PEZZI[f'coda{i}'] = (t.round().astype('uint8'), np.stack([M * 0, M * 0, M.clip(0, 255)], -1).astype('uint8'))
# ---------- fogli ----------
F = {}
def foglio(nome, chiavi, X, largo, col, masch):
    chiavi = sorted(chiavi, key=lambda k: -X[k][0].shape[0]); x = y = r = 0; pos = {}
    for k in chiavi:
        h, w = X[k][0].shape[:2]
        if x + w + 1 > largo: x = 0; y += r + 1; r = 0
        pos[k] = (x, y, w, h); x += w + 1; r = max(r, h)
    B = np.zeros((y + r, largo, 4), 'uint8'); M = np.zeros((y + r, largo, 3), 'uint8')
    for k, (x, y, w, h) in pos.items():
        B[y:y + h, x:x + w] = X[k][0]; F[k] = [nome, x, y, w, h]
        if X[k][1] is not None: M[y:y + h, x:x + w] = np.where(X[k][0][..., 3:] > 8, (X[k][1].astype(int) + 8) // 17 * 17, 0)
    Image.fromarray(B).save(f'{OUT}{nome}.webp', quality=col, method=6, alpha_quality=90)
    if masch: Image.fromarray(M).save(f'{OUT}{nome}_m.webp', lossless=True, quality=100, method=6)
    print(nome, B.shape, os.path.getsize(f'{OUT}{nome}.webp') // 1024, 'KB', (os.path.getsize(f'{OUT}{nome}_m.webp') // 1024 if masch else 0), 'KB')
for e in ANG: foglio(e, [k for k in C if k.startswith(e + '/')], C, 1024, 90, True)
foglio('teste', [k for k in PEZZI if k[-1] in '012' and k[:-1] in TESTE or k.startswith('coda')], PEZZI, 1300, 90, True); foglio('cose', [k for k in PEZZI if k[:2] in ('c_', 'd_', 'v_')], PEZZI, 1024, 90, False)
json.dump(dict(f=F, corpi={k: [D[k]['x'], D[k]['y']] for k in D}, pose=POSE, raggio=RAG, teste=TESTE, cose=COSE), open(OUT + 'pezzi.json', 'w'), separators=(',', ':')); print(os.path.getsize(OUT + 'pezzi.json') // 1024, 'KB di misure')
