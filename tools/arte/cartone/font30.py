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
    base = {'À': 'A', 'È': 'E', 'É': 'E', 'Ì': 'I', 'Ò': 'O', 'Ù': 'U'}.get(ch); acc = bool(base); lett = ch; ch = base or ch
    x0, y0, x1, y1 = f.getbbox(ch); t = Image.new('L', (x1 - x0 + 8, y1 - y0 + 8)); ImageDraw.Draw(t).text((4 - x0, 4 - y0), ch, font=f, fill=255)
    k = (54 if not acc else 47) / hc          # le maiuscole sono alte poco meno di sette punti; quelle con l'accento un filo meno
    if ch == 'O': k *= hc / (y1 - y0) * 1.03   # la O di questo carattere è più bassa delle altre: con l'accento sembrava minuscola (0.1.33)
    larg = ch in "MWNOQGDCU#@&%©" or ch.isdigit(); w, h = t.width * k * (1.14 if not acc else 1.26), t.height * k; mx = 61 if larg else 59
    if w > mx: w = mx
    t = t.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS); yy = 59 - h + 4 * k if acc else 59 - h + 4 * k if ch == 'O' else (y0 - 4 - cap[1]) * k + 5; S.paste(t, (X + round((C - w) / 2), Y + max(0, min(C - t.height, round(yy)))))
    if acc: q = ImageDraw.Draw(S); q.polygon([(X + 18, Y + 0), (X + 31, Y + 0), (X + 42, Y + 9), (X + 30, Y + 9)] if lett != 'É' else [(X + 46, Y + 0), (X + 33, Y + 0), (X + 22, Y + 9), (X + 34, Y + 9)], fill=255)
# La I ha le grazie: in un carattere a passo fisso, sola soletta sembra un buco.
d = ImageDraw.Draw(S)
for ch in 'IÌ':
    i = O.index(ch); X, Y = (i % 16) * C, (i // 16) * C; y0 = 5 if ch == 'I' else 13; d.polygon([(X + 15, Y + y0), (X + 49, Y + y0 - 1), (X + 48, Y + y0 + 11), (X + 16, Y + y0 + 12)], fill=255); d.polygon([(X + 14, Y + 47), (X + 49, Y + 46), (X + 50, Y + 58), (X + 15, Y + 59)], fill=255)
W = Image.new('RGBA', S.size, (255, 255, 255, 0)); W.putalpha(S); W.save('assets/cartone/font30.webp', lossless=True, quality=90); b = Image.new('RGB', S.size, (120, 20, 30)); b.paste(W, (0, 0), W); b.save('/tmp/v29/font30.png'); print(len(O), S.size)
