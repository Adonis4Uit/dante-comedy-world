"""Fogli di riferimento dei terreni, delle passerelle, di San Pietro e degli effetti (super grafica). uso: python3 tools/arte/fogli_terra.py cartella"""
import os, sys, json
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/')
def epx(a):
    a = a.convert('RGBA'); w, h = a.size; p = a.load(); o = Image.new('RGBA', (w * 2, h * 2)); q = o.load(); P = lambda x, y: p[min(max(x, 0), w - 1), min(max(y, 0), h - 1)]
    for y in range(h):
        for x in range(w):
            c = p[x, y]; s, g, l, r = P(x, y - 1), P(x, y + 1), P(x - 1, y), P(x + 1, y); v = s != g and l != r
            q[x * 2, y * 2] = l if v and l == s else c; q[x * 2 + 1, y * 2] = r if v and s == r else c; q[x * 2, y * 2 + 1] = l if v and l == g else c; q[x * 2 + 1, y * 2 + 1] = r if v and g == r else c
    return o
def hd(n): f = A + 'hd/' + n + '.png'; return Image.open(f).convert('RGBA') if os.path.exists(f) else epx(Image.open(A + n + '.png'))
BIOMI = ['selva', 'acheronte', 'limbo', 'lussuria', 'gola', 'avarizia', 'dite', 'malebolge', 'cocito', 'paradiso', 'silenzio', 'tetti', 'sabbia', 'posta', 'amore', 'cucina', 'miniera', 'mercato', 'giostra', 'pista', 'teatro', 'biblioteca', 'autogrill', 'fogne']
def griglia(L, col, rig, zmax, margine=70):
    M = Image.new('RGB', (2048, 1536), (128, 128, 128)); cw, ch = 2048 // col, 1536 // rig
    for k, n in enumerate(L): a = hd(n); z = max(1, min(zmax, int(min((cw - margine) / a.width, (ch - margine) / a.height)))); a = a.resize((a.width * z, a.height * z), 0); M.paste(a, ((k % col) * cw + (cw - a.width) // 2, (k // col) * ch + (ch - a.height) // 2), a)
    return M.quantize(128)
if __name__ == '__main__':
    O = sys.argv[1] + '/'; os.makedirs(O, exist_ok=True); ind = {}
    for i in range(0, 24, 4):
        M = Image.new('RGB', (2048, 1536), (128, 128, 128))
        for k, b in enumerate(BIOMI[i:i + 4]):
            t, f = hd(f'tiles/{b}_top').crop((0, 0, 64, 32)), hd(f'tiles/{b}_fill'); q = Image.new('RGBA', (192, 144))
            for x in range(3):
                q.paste(t, (x * 64, 0))
                for y in (32, 96): q.paste(f, (x * 64, y))
            q = q.resize((960, 720), 0); M.paste(q, ((k % 2) * 1024 + 32, (k // 2) * 768 + 24), q)
        M.quantize(128).save(O + f'terra{i // 4}.png'); ind[f'terra{i // 4}'] = {'b': BIOMI[i:i + 4]}
    def f(n, L, c, r, z, m=70): griglia(L, c, r, z, m).save(O + n + '.png'); ind[n] = {'col': c, 'rig': r, 'l': L}
    f('pass0', ['tiles/pass_' + x for x in 'busta crosta cuori ferro ghiaccio legno luci mestolo oro pietra riga rotaia tegola tenda'.split()] + ['tiles/nuvola', 'tiles/nuvola2'], 2, 8, 9, 40)
    f('pie0', [f'boss/pietro{i}' for i in range(5)], 3, 2, 8)
    f('fx0', ['fx/' + x for x in 'aureola0 aureola1 cattivo0 cattivo1 chiave0 foglia forca fumo0 fumo1 fumo2 ghianda goccia libro0 libro1 libro2 nota onda0 piuma plettro schiuma scintilla0 scintilla1 terra'.split()] + ['ui/cuore0', 'ui/cuore1', 'ui/moneta0', 'ui/moneta1', 'ui/moneta2', 'ui/moneta3', 'ui/moneta4'], 6, 5, 12, 80)
    f('fx1', ['ui/moneta5', 'ui/soldo', 'ui/avanti', 'ui/cursore', 'tiles/spine0', 'tiles/spine1', 'tiles/spine2', 'tiles/crepa', 'tiles/portone', 'tiles/dettaglio_acheronte', 'tiles/dettaglio_gola', 'tiles/dettaglio_limbo', 'tiles/dettaglio_lussuria', 'tiles/dettaglio_paradiso', 'tiles/dettaglio_selva'], 5, 4, 9, 80)
    json.dump(ind, open(O + 'fogli2.json', 'w'), indent=0); print(len(ind))
