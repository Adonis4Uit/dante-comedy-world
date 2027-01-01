"""Prepara i disegni delle aperture del gioco (0.1.29): da assets/aperture e assets/fumetto a museo/ap-*.webp. Stanno accanto alla pagina quando il gioco è installato; li mostra src/apertura.html."""
import os, shutil
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A, F, M = R + '/assets/aperture/', R + '/assets/fumetto/', R + '/museo/'
def taglia(da, a, W, H, q=76, cy=.5):
    im = Image.open(F + da + '.webp').convert('RGB'); r = max(W / im.width, H / im.height); im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS); x = (im.width - W) // 2; y = round((im.height - H) * cy); im.crop((x, y, x + W, y + H)).save(M + a + '.webp', quality=q, method=6)
def piccolo(da, a, h, q=82, dove=F): im = Image.open(dove + da + '.webp').convert('RGBA'); im = im.crop(im.getbbox()); im.resize((round(im.width * h / im.height), h), Image.LANCZOS).save(M + a + '.webp', quality=q, method=6)
for f in sorted(os.listdir(A)):
    if f.endswith('.webp') and f != 'ap-logo.webp': shutil.copy(A + f, M + f)
taglia('f-imbuto-alto', 'ap-tuffo-a', 900, 1592, 72); taglia('f-imbuto', 'ap-tuffo-l', 1600, 905, 74); taglia('f-firenze-alto', 'ap-stelle-a', 1000, 1571, 76, 1); taglia('f-firenze', 'ap-stelle-l', 1600, 905, 76, 1)
piccolo('f-costellazione', 'ap-stelle-c', 640); piccolo('f-d-tuffo', 'ap-tuffo-d', 620); piccolo('f-b-salta', 'ap-tuffo-b', 560); piccolo('f-v-plana', 'ap-tuffo-v', 560)
piccolo('f-d-corre', 'ap-corre', 190); piccolo('f-d-sviene', 'ap-sviene', 190); piccolo('ap-logo', 'ap-logo', 400, 88, A)
t = 0
for f in sorted(os.listdir(M)):
    if f.startswith('ap-'): n = os.path.getsize(M + f); t += n; print(f, n // 1024, end=' | ')
print('\ntotale', t // 1024, 'KB')
