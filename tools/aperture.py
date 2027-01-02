"""Prepara i disegni delle aperture del gioco (0.1.29): da assets/aperture e assets/fumetto a museo/ap-*.webp. Stanno accanto alla pagina quando il gioco è installato; li mostra src/apertura.html."""
import os, shutil
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A, F, M = R + '/assets/aperture/', R + '/assets/fumetto/', R + '/museo/'
def taglia(da, a, W, H, q=76, cy=.5):
    im = Image.open(F + da + '.webp').convert('RGB'); r = max(W / im.width, H / im.height); im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS); x = (im.width - W) // 2; y = round((im.height - H) * cy); im.crop((x, y, x + W, y + H)).save(M + a + '.webp', quality=q, method=6)
def piccolo(da, a, h, q=82, dove=F): im = Image.open(dove + da + '.webp').convert('RGBA'); im = im.crop(im.getbbox()); im.resize((round(im.width * h / im.height), h), Image.LANCZOS).save(M + a + '.webp', quality=q, method=6)
for f in sorted(os.listdir(A)):
    if f.endswith('.webp') and not f.startswith('ap-logo'): shutil.copy(A + f, M + f)
taglia('f-imbuto-alto', 'ap-tuffo-a', 900, 1592, 72); taglia('f-imbuto', 'ap-tuffo-l', 1600, 905, 74); taglia('f-firenze-alto', 'ap-stelle-a', 1000, 1571, 76, 1); taglia('f-firenze', 'ap-stelle-l', 1600, 905, 76, 1)
piccolo('f-costellazione', 'ap-stelle-c', 640); piccolo('f-d-tuffo', 'ap-tuffo-d', 620); piccolo('f-b-salta', 'ap-tuffo-b', 560); piccolo('f-v-plana', 'ap-tuffo-v', 560)
piccolo('f-d-corre', 'ap-corre', 190); piccolo('f-d-sviene', 'ap-sviene', 190); piccolo('ap-logo', 'ap-logo', 400, 88, A); piccolo('ap-logo30', 'ap-logo-cartone', 440, 88, A)
# Chi corre sulla barra (0.1.31): lo sprite vero di ogni grafica, in quattro passi. A 8 e 16 bit punto per punto, in 2.5D dal suo foglio.
import json
def passi(nome, L, ms=85): L[0].save(M + 'ap-' + nome + '.webp', save_all=True, append_images=L[1:], duration=ms, loop=0, lossless=True, method=6) if len(L) > 1 else L[0].save(M + 'ap-' + nome + '.webp', lossless=True, method=6)
def uguali(L): W, H = max(i.width for i in L), max(i.height for i in L); O = [Image.new('RGBA', (W, H)) for _ in L]; [o.paste(i, ((W - i.width) // 2, H - i.height)) for o, i in zip(O, L)]; return O
for n, d, e in (('otto', R + '/assets/', '.png'), ('sedici', R + '/assets/hd/', '.png')): passi(n + '-corre', uguali([Image.open(f'{d}dante/corsa{i}{e}').convert('RGBA') for i in range(4)])); passi(n + '-sviene', [Image.open(f'{d}dante/colpito{e}').convert('RGBA')])
SJ = json.load(open(R + '/assets/super/super.json')); S0 = Image.open(R + '/assets/super/s0.webp').convert('RGBA'); K = lambda n: S0.crop((SJ[n][1], SJ[n][2], SJ[n][1] + SJ[n][3], SJ[n][2] + SJ[n][4])); passi('super-corre', uguali([K(f'dante/corsa{i}') for i in range(4)])); passi('super-sviene', [K('dante/colpito')])
t = 0
for f in sorted(os.listdir(M)):
    if f.startswith('ap-'): n = os.path.getsize(M + f); t += n; print(f, n // 1024, end=' | ')
print('\ntotale', t // 1024, 'KB')
