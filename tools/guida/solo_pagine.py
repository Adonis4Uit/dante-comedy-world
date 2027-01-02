"""Rifà solo le pagine della home, non i disegni (che casa.py ha già messo nella cartella): python3 tools/guida/solo_pagine.py CARTELLA. Un secondo invece di due minuti."""
import base64, os, re, sys
QUI = os.path.dirname(os.path.abspath(__file__)); R = QUI + '/../..'; U = sys.argv[1]; v = open(U + '/home.html').read(); i = v.index('const SP = ') + 11; SP = v[i:v.index(';\n', i)] if v[i] == '[' else 'null'; assert SP[0] == '[', 'prima serve casa.py'
os.system(f'python3 {QUI}/inglese.py'); tutto = ''
for n in ('home', 'home-en'):
    h = open(f'{R}/sito/{n}.html').read().replace('/*SPRITE*/null', SP); h = re.sub(r'url\(/\*F:([\w-]+)\*/\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open(f'{QUI}/caratteri/{m[1]}.woff2', 'rb').read()).decode() + ')', h); open(f'{U}/{n}.html', 'w').write(h); tutto += h
for f in os.listdir(R + '/assets/fumetto/strati'): open(f'{U}/home-st-{f}', 'wb').write(open(f'{R}/assets/fumetto/strati/{f}', 'rb').read())
print('mancano:', [f for f in set(re.findall(r'home-[\w-]+\.(?:webp|mp4)', tutto)) if not os.path.exists(f'{U}/{f}')])
