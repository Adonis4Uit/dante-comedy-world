"""Le copertine dei capitoli col personaggio vero del gioco (0.1.31), a 16 e a 8 bit. python3 copertine31.py CARTELLA  (c_<nome>.webp 640x360; cocito e malebolge sono ritagli da rimettere al loro posto)."""
import sys, numpy as np
from PIL import Image, ImageFilter
D = sys.argv[1]; A = 'assets/'; CHI = dict(gola=(300, 20, 600, 290), paradiso=(50, 100, 290, 270), limbo=(340, 10, 590, 250), avarizia=(340, 30, 480, 130), cocito=(40, 20, 430, 220), malebolge=(120, 0, 600, 170), acheronte=(360, 20, 560, 200)); DUE = dict(acheronte=(185, 145, 300, 245), avarizia=(190, 180, 300, 300)); RIT = dict(cocito=(0, 0, 432, 288, 0), malebolge=(80, 0, 640, 200, 1), acheronte=(330, 0, 640, 290, 1))
for k, z in CHI.items():
    n = Image.open(f'{D}/c_{k}.webp').convert('RGB')
    if k in RIT:
        x0, y0, x1, y1, _ = RIT[k]; v = Image.open(f'{sys.argv[2]}/hd_{k}.webp').convert('RGB'); w, h = x1 - x0, y1 - y0; n = n.resize((w, n.height), Image.LANCZOS).crop((0, 0, w, h)) if n.height < h + 2 or n.height > h else n
        m = np.ones((h, w), 'float32'); f = 14; r = np.linspace(0, 1, f)
        if x0 > 0: m[:, :f] *= r
        if x1 < 640: m[:, -f:] *= r[::-1]
        m[-f:] *= r[::-1][:, None]; o = v.copy(); o.paste(n, (x0, y0), Image.fromarray((m * 255).astype('uint8'))); n = o
    n.save(A + f'hd/copertine/{k}.webp', quality=90, method=6)
    # 8 bit: pochi colori, ma quelli del personaggio ci sono sempre (il suo pezzo pesa di più nella scelta).
    p = n.resize((320, 180), Image.LANCZOS); c = n.crop(z).resize(((z[2] - z[0]) // 2, (z[3] - z[1]) // 2), Image.LANCZOS); g = Image.new('RGB', (320, 180 + c.height * 2)); g.paste(p, (0, 0)); [g.paste(c, (x, y)) for x in range(0, 320, c.width) for y in (180, 180 + c.height)]
    if k in DUE: z2 = DUE[k]; c2 = n.crop(z2).resize((160, 180), Image.LANCZOS); h = Image.new('RGB', (320, g.height + 180)); h.paste(g, (0, 0)); h.paste(c2, (0, g.height)); h.paste(c2, (160, g.height)); g = h
    q = g.quantize(20, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE); p.quantize(palette=q, dither=Image.Dither.NONE).convert('RGBA').save(A + f'copertine/{k}.png', optimize=True)
