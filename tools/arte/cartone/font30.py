# Il carattere del cartone: le lettere del gioco (FONT_ORDER) disegnate da un carattere libero (Luckiest Guy, licenza Apache 2.0), una casella 8x8 per lettera, 8 punti per punto.
# uso: python3 tools/arte/cartone/font30.py luckiest-guy.ttf   → assets/cartone/font30.webp
import re, sys
from PIL import Image, ImageDraw, ImageFont
O = re.search(r'FONT_ORDER = "((?:[^"\\]|\\.)*)"', open('src/core.js', encoding='utf8').read()).group(1).replace('\\"', '"'); Z = 8; C = 8 * Z; K = 4; f = ImageFont.truetype(sys.argv[1], 400); cap = f.getbbox('H'); hc = cap[3] - cap[1]
S = Image.new('L', (16 * C, 5 * C))
for i, ch in enumerate(O):
    if ch == ' ': continue
    X, Y = (i % 16) * C, (i // 16) * C
    if ch == '♥':
        t = Image.new('L', (C * K, C * K)); d = ImageDraw.Draw(t); s = C * K / 64; d.ellipse([6 * s, 10 * s, 34 * s, 38 * s], fill=255); d.ellipse([30 * s, 10 * s, 58 * s, 38 * s], fill=255); d.polygon([(8.5 * s, 31 * s), (55.5 * s, 31 * s), (32 * s, 58 * s)], fill=255); S.paste(t.resize((C, C), Image.LANCZOS), (X, Y)); continue
    x0, y0, x1, y1 = f.getbbox(ch); t = Image.new('L', (x1 - x0 + 8, y1 - y0 + 8)); ImageDraw.Draw(t).text((4 - x0, 4 - y0), ch, font=f, fill=255)
    acc = ch in 'ÀÈÉÌÒÙ'; k = (54 if not acc else 54) / hc          # le maiuscole sono alte poco meno di sette punti
    if acc: k = 60 / (y1 - y0)
    larg = ch in "MWNOQGDCUÒÙ#@&%©" or ch.isdigit(); w, h = t.width * k * 1.14, t.height * k; mx = 61 if larg else 59
    if w > mx: w = mx
    t = t.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS); yy = 58 - h + 4 * k if acc else (y0 - 4 - cap[1]) * k + 5; S.paste(t, (X + round((C - w) / 2), Y + max(0, min(C - t.height, round(yy)))))
W = Image.new('RGBA', S.size, (255, 255, 255, 0)); W.putalpha(S); W.save('assets/cartone/font30.webp', lossless=True, quality=90); b = Image.new('RGB', S.size, (120, 20, 30)); b.paste(W, (0, 0), W); b.save('/tmp/v29/font30.png'); print(len(O), S.size)
