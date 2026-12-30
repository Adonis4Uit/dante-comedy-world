"""Disegni della 0.1.17 (nuoto, volo, binari): da un foglio a 4 punti per punto logico (viaggi.webp + viaggi.json) alle tre grafiche.
uso: python3 tools/arte/viaggi.py cartella [numero del foglio super]"""
import json, os, sys
import numpy as np
from PIL import Image, ImageEnhance
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); sys.path.insert(0, R + '/tools'); from otto import fai
D = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 6; A = R + '/assets/'; J = json.load(open(D + '/viaggi.json')); F = Image.open(D + '/viaggi.webp').convert('RGBA')
def ridotto(im, sz):
    a = np.array(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; t = np.array(Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA').resize(sz, Image.LANCZOS)).astype(np.float32); al = t[..., 3:]; t[..., :3] = np.where(al > 0, t[..., :3] * 255 / np.maximum(al, 1), 0); return t.clip(0, 255).astype('uint8')
def pixel(im):  # 16 bit: pochi colori pieni e contorno nero
    t = ridotto(im, (im.width // 2, im.height // 2)); op = t[..., 3] > 120; rgb = Image.fromarray(t[..., :3]); rgb = ImageEnhance.Color(ImageEnhance.Contrast(rgb).enhance(1.12)).enhance(1.15); q = np.array(rgb.quantize(22, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE).convert('RGB')); o = np.zeros_like(t); o[..., :3] = q; o[..., 3] = np.where(op, 255, 0); o[~op] = 0
    p = np.pad(op, 1); bordo = op & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]); o[bordo, :3] = 0; return Image.fromarray(o)
S = json.load(open(A + 'super/super.json')); S = {k: v for k, v in S.items() if v[0] != N}; x = y = h = 0; P = []
for n, (a, b, w, k) in sorted(J.items(), key=lambda q: -q[1][3]):
    im = F.crop((a, b, a + w, b + k)); hd = pixel(im); os.makedirs(os.path.dirname(A + 'hd/' + n), exist_ok=True); os.makedirs(os.path.dirname(A + n), exist_ok=True); hd.save(A + 'hd/' + n + '.png', optimize=True); fai(hd).save(A + n + '.png', optimize=True)
    q = im
    if x + q.width > 1400: x = 0; y += h + 2; h = 0
    P.append((q, x, y)); S[n] = [N, x, y, q.width, q.height, 0, 0]; x += q.width + 2; h = max(h, q.height)
M = Image.new('RGBA', (1400, y + h))
for q, a, b in P: M.paste(q, (a, b))
M.save(A + f'super/s{N}.webp', quality=88, method=6, alpha_quality=88); json.dump(S, open(A + 'super/super.json', 'w'), separators=(',', ':'))
for n in ('stige', 'lava', 'volo', 'binari'):
    if not os.path.exists(f'{D}/{n}.webp'): continue
    im = Image.open(f'{D}/{n}.webp').convert('RGB'); open(A + f'hd/sfondi/{n}.webp', 'wb').write(open(f'{D}/{n}.webp', 'rb').read()); im.resize((320, 180), Image.LANCZOS).quantize(26, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').save(A + f'sfondi/{n}.png', optimize=True)
print(len(J), 'disegni', os.path.getsize(A + f'super/s{N}.webp') // 1024, 'KB')
