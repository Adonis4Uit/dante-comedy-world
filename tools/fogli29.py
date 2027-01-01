"""Chiude i fogli dei passaggi e il palchetto di fine livello (assets/fogli29/*.webp, dipinti) in museo/fogli.js, nelle tre grafiche: 8 bit (320 punti e i colori del gioco), 16 bit (640 punti) e 2.5D. Il gioco li carica da solo (src/palco.js)."""
import base64, io, json, os, re
from PIL import Image
import numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = R + '/assets/fogli29/'
PAL = [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in re.findall(r"'(#[0-9a-f]{6})'", re.search(r'export const PAL = \{(.*?)\};', open(R + '/src/core.js').read(), re.S).group(1))]
PAL += [(60, 20, 8), (172, 120, 60), (252, 224, 168), (216, 184, 128), (200, 60, 24), (252, 184, 40), (120, 16, 8), (64, 128, 72), (40, 72, 160), (208, 200, 190), (108, 108, 120), (96, 176, 164)]
# Il riquadro vuoto dove va il ritratto: diventa trasparente, così graffette e nastri restano davanti alla faccia. [x, y, x2, y2] su 1280x720
BUCHI = {'fo-dante': (136, 180, 498, 540), 'fo-bea': (122, 143, 511, 518), 'fo-virgilio': (155, 190, 510, 553)}
def pacco(im, **o): b = io.BytesIO(); im.save(b, 'WEBP', method=6, **o); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(), len(b.getvalue())
def rid(im, W):
    a = np.asarray(im).astype(float) / 255; a[..., :3] *= a[..., 3:]; H = round(im.height * W / im.width); ch = [np.asarray(Image.fromarray(a[..., i].astype(np.float32), 'F').resize((W, H), Image.BOX if im.width % W == 0 else Image.LANCZOS)) for i in range(4)]; al = np.clip(ch[3], 0, 1); rgb = np.stack([np.clip(c / np.maximum(al, 1e-3), 0, 1) for c in ch[:3]], -1); return rgb * 255, al
def tinte(rgb, al, P):
    P = np.array(P, float); w = np.array([.9, 1.2, .8]); d = ((rgb[:, :, None, :] - P[None, None]) * w) ** 2; k = d.sum(-1).argmin(-1); o = P[k].astype(np.uint8); return Image.fromarray(np.dstack([o, np.where(al > .5, 255, 0).astype(np.uint8)]), 'RGBA')
O, tot = {}, 0
for f in ('fo-dante', 'fo-bea', 'fo-virgilio', 'palco'):
    im = Image.open(D + f + '.webp').convert('RGBA')
    if f in BUCHI:
        a = np.asarray(im).copy(); x, y, x2, y2 = BUCHI[f]; z = a[y:y2, x:x2, :3].astype(int); c = np.median(z[60:-60, 40:-40].reshape(-1, 3), 0); d = np.abs(z - c).sum(2); a[y:y2, x:x2, 3] = np.clip((d - 40) * 255 // 70, 0, 255).astype(np.uint8); im = Image.fromarray(a, 'RGBA')
    W = 320 if f != 'palco' else 256; L = {}
    rgb, al = rid(im, W); rgb = np.clip((rgb - 128) * 1.12 + 130, 0, 255); u, n8 = pacco(tinte(rgb, al, PAL), lossless=True); L['8'] = u
    rgb, al = rid(im, W * 2); q = Image.fromarray(np.clip((rgb - 128) * 1.06 + 129, 0, 255).astype(np.uint8)).quantize(60, dither=Image.Dither.NONE); u, n16 = pacco(Image.fromarray(np.dstack([np.asarray(q.convert('RGB')), np.where(al > .5, 255, 0).astype(np.uint8)]), 'RGBA'), lossless=True); L['16'] = u
    g = im if f != 'palco' else im.resize((1024, round(im.height * 1024 / im.width)), Image.LANCZOS); u, n32 = pacco(g, quality=82); L['32'] = u; O[f] = L; tot += n8 + n16 + n32; print(f, n8 // 1024, n16 // 1024, n32 // 1024, 'KB')
open(R + '/museo/fogli.js', 'w').write('window.DCW_FOGLI=' + json.dumps(O, separators=(',', ':')) + ';\n'); print('museo/fogli.js', os.path.getsize(R + '/museo/fogli.js') // 1024, 'KB')
