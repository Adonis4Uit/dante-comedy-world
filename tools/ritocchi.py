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
