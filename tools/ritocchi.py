"""Ritocchi a mano sui fotogrammi: occhi di Dante e simili. Si può rilanciare quante volte si vuole."""
import os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
K, SK = (0, 0, 0, 255), (248, 184, 136, 255)
T = {
    'dante/fermo0': [(11, 8, K), (11, 9, K)],
    'dante/fermo1': [(12, 8, K), (12, 9, K)],
    'dante/cade': [(13, 8, K), (13, 9, K)],
}
for n, px in T.items():
    p = os.path.join(R, n + '.png'); im = Image.open(p).convert('RGBA')
    for x, y, c in px: im.putpixel((x, y), c)
    im.save(p, optimize=True)

# Mezzibusti della sigla: contorno nero continuo, come gli altri personaggi.
def contorno(n):
    p = os.path.join(R, 'sigla', n + '.png'); im = Image.open(p).convert('RGBA'); w, h = im.size; a = im.load()
    pieno = lambda x, y: 0 <= x < w and 0 <= y < h and a[x, y][3] > 0 and a[x, y] != K
    if any(pieno(0, y) or pieno(w - 1, y) for y in range(h)) or any(pieno(x, 0) for x in range(w)):
        q = Image.new('RGBA', (w + 2, h + 1)); q.paste(im, (1, 1)); im = q; w, h = im.size; a = im.load()
    da = [(x, y) for y in range(h) for x in range(w) if a[x, y][3] == 0 and any(pieno(x + i, y + j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for x, y in da: a[x, y] = K
    im.save(p, optimize=True)
for n in ('dante', 'bea', 'virgilio'): contorno(n)
p = os.path.join(R, 'sigla', 'minosse.png'); im = Image.open(p).convert('RGBA'); a = im.load()
for y in range(im.height):
    for x in range(im.width):
        if a[x, y][:3] in ((60, 60, 80), (160, 160, 168)) and a[x, y][3]: a[x, y] = K
im.save(p, optimize=True)
