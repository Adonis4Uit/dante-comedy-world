"""Icone di tutte le app (Android, Windows, Linux, Mac), ricavate dagli sprite del gioco."""
import math, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = R + '/assets/'
GIALLO, ARANCIO, ORO, NERO = (248, 216, 56, 255), (228, 132, 24, 255), (252, 252, 252, 255), (0, 0, 0, 255)
def raggi(n):
    im = Image.new('RGBA', (n, n))
    for y in range(n):
        for x in range(n):
            a = math.atan2(y - n * .56, x - n / 2); im.putpixel((x, y), GIALLO if int((a + math.pi) / math.pi * 10 + .5) % 2 else ARANCIO)
    return im
dante = Image.open(A + 'sigla/dante.png').convert('RGBA')
testa = dante.crop((0, 0, 88, 76)); testa = testa.crop(testa.getbbox())
def quadro(n, dy=0):
    q = raggi(n); x = (n - testa.width) // 2; q.alpha_composite(testa, (x, n - testa.height - dy)); return q
# Icona piena, con bordo nero e oro.
base = quadro(96, 3)
for i in range(96):
    for k in (0, 1, 2):
        for p in ((i, k), (i, 95 - k), (k, i), (95 - k, i)): base.putpixel(p, NERO if k == 0 else ORO)
def salva(im, f, s): os.makedirs(os.path.dirname(f), exist_ok=True); im.resize((s, s), 0 if s % im.width == 0 else Image.LANCZOS).save(f, optimize=True)
grande = base.resize((960, 960), 0)
for d, s in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
    salva(grande, f'{R}/android/app/src/main/res/mipmap-{d}/ic_launcher.png', s)
# Icona adattiva: 108 unità, il centro (66) è sempre visibile.
fondo = raggi(144); davanti = Image.new('RGBA', (144, 144)); davanti.alpha_composite(testa, ((144 - testa.width) // 2 + 2, 144 - 22 - testa.height))
salva(fondo, R + '/android/app/src/main/res/drawable-nodpi/icona_fondo.png', 432); salva(davanti, R + '/android/app/src/main/res/drawable-nodpi/icona_davanti.png', 432)
os.makedirs(R + '/desktop', exist_ok=True)
grande.resize((512, 512), Image.LANCZOS).save(R + '/desktop/icona.png', optimize=True)
grande.resize((256, 256), Image.LANCZOS).save(R + '/desktop/icona.ico', sizes=[(s, s) for s in (16, 24, 32, 48, 64, 128, 256)])
grande.resize((1024, 1024), Image.LANCZOS).save(R + '/desktop/icona.icns')
print('icone fatte')
