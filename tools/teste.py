"""Trova la testa in ogni fotogramma dei tre eroi e scrive assets/teste.json: fotogramma → [centro x, cima y, mento y]. Serve per cappelli, occhiali e teste nuove."""
import glob, json, os
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets') + '/'
h = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
PELLE, VERDI, GIALLO = h('f8b888'), {h('00a800'), h('005800')}, h('f8d838')
# Fotogrammi in cui la testa è coperta o girata: niente accessori.
SALTA = {'dante/piantato', 'dante/gallina0', 'dante/gallina1'}
def testa(w, f):
    im = Image.open(f).convert('RGBA'); W, H = im.size; px = im.load(); riga = lambda j, C: [i for i in range(W) if px[i, j][3] and px[i, j][:3] in C]
    if w != 'bea':
        q = [(i, j) for j in range(H) for i in riga(j, VERDI)]
        if len(q) >= 5:
            top = min(j for _, j in q); q = [(i, j) for i, j in q if j < top + 9]; x0, x1 = min(i for i, _ in q), max(i for i, _ in q); cx = (x0 + x1) // 2 + (0 if W < 26 else 0)
            return [cx, max(0, top - 1), min(H - 1, top + 14)]
    # Beatrice: il viso è la prima striscia di pelle che ha i capelli biondi subito a sinistra e sopra.
    giallo = lambda i, j: 0 <= i < W and 0 <= j < H and px[i, j][3] and px[i, j][:3] == GIALLO
    for j in range(H):
        t = []
        for i in riga(j, {PELLE}):
            if t and i == t[-1][-1] + 1: t[-1].append(i)
            else: t.append([i])
        for z in t:
            if len(z) >= 2 and sum(giallo(z[0] - d, j) for d in (1, 2, 3, 4)) >= 2 and sum(giallo(z[0] + d, j - 1 - e) for d in range(3) for e in range(4)) >= 3: return [z[0] + 1, max(0, j - 6), min(H - 1, j + 9)]
    return None
if __name__ == '__main__':
    T = {}
    for w in ('dante', 'bea', 'virgilio'):
        for f in sorted(glob.glob(A + w + '/*.png')):
            k = w + '/' + os.path.basename(f)[:-4]; q = None if k in SALTA else testa(w, f)
            if q: T[k] = q
    T.update({'bea/lancia': [22, 5, 20], 'bea/corsa2': [24, 7, 22]}) # sistemati a mano
    json.dump(T, open(A + 'teste.json', 'w'), separators=(',', ':')); print('teste', len(T))
    # Teste da mettere sulle spalle di un altro: si ritagliano dagli sprite, girate verso destra.
    R = dict(pecora=('comparse/pecora0', 2, 0, 19, 14), gufo=('comparse/gufo0', 3, 0, 18, 12), pinguino=('nemici/pinguino0', 0, 0, 14, 9), diavolo=('nemici/scagnozzo0', 9, 0, 21, 12), scheletro=('nemici/turista0', 0, 0, 17, 13), toro=('boss/minotauro0', 5, 0, 31, 19),
             pulcinella=('ospiti/pulcinella0', 7, 0, 28, 16), volpe=('ospiti/volpe0', 1, 0, 22, 15), gatto=('ospiti/gatto0', 0, 0, 17, 15), burattino=('ospiti/pinocchio0', 0, 0, 29, 16), robot=('ospiti/robot0', 3, 0, 18, 14), cavaliere=('ospiti/orlando0', 8, 0, 26, 17), mimo=('nemici/mimo0', 5, 0, 17, 11), fantasma=('nemici/timido0', 0, 0, 17, 17), medusa=('boss/medusa0', 8, 0, 38, 19), saggio=('comparse/omero0', 9, 0, 26, 16))
    os.makedirs(A + 'abiti', exist_ok=True)
    for n, (f, *q) in R.items():
        im = Image.open(A + f + '.png').convert('RGBA').crop(q).transpose(Image.FLIP_LEFT_RIGHT); b = im.getbbox(); im.crop(b).save(A + f'abiti/t_{n}.png')
    for n in ('dante', 'bea', 'virgilio'):
        cx, a, z = T[n + '/fermo0']; im = Image.open(A + n + '/fermo0.png').convert('RGBA').crop((max(0, cx - 10), max(0, a - 1), cx + 11, z + 1)); im.crop(im.getbbox()).save(A + f'abiti/t_{n}.png')
