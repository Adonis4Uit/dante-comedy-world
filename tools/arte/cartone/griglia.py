# Fogli da ridisegnare nello stile del cartone: i disegni 2.5D in griglia, uno per casella. uso: python3 tools/arte/cartone/griglia.py USCITA   → USCITA/<foglio>.jpg e voci nuove in nomi30.json
import json, re, sys, os
from PIL import Image
D = sys.argv[1]; os.makedirs(D, exist_ok=True); S = json.load(open('assets/super/super.json')); F = json.loads(re.search(r'FRAMES = (\{.*?\});\n', open('src/atlas.js', encoding='utf8').read(), re.S).group(1)); FO = {}
fatti = set(json.load(open('assets/cartone/cartone.json'))['f']); num = lambda k: (re.sub(r'\d+$', '', k), int(re.search(r'(\d+)$', k).group(1)) if re.search(r'\d+$', k) else 0)
def im(k):
    q = S[k]
    if q[0] not in FO: FO[q[0]] = Image.open(f'assets/super/s{q[0]}.webp').convert('RGBA')
    return FO[q[0]].crop((q[1], q[2], q[1] + q[3], q[2] + q[4]))
def tutti(pre, via=()): return sorted([k for k in F if k.startswith(pre) and k not in fatti and k in S and not any(v in k for v in via)], key=num)
def a_gruppi(L, n):   # i fotogrammi dello stesso personaggio restano nello stesso foglio
    fam = {}
    for k in L: fam.setdefault(num(k)[0], []).append(k)
    G = [[]]
    for v in sorted(fam.values(), key=lambda v: -len(v)):
        for g in G:
            if len(g) + len(v) <= n: g += v; break
        else: G.append(list(v))
    return [g for g in G if g]
X = {}
for i, g in enumerate(a_gruppi(tutti('nemici/'), 16)): X[f'n{i+1}'] = (g, 4)
for i, g in enumerate(a_gruppi(tutti('boss/'), 9)): X[f'k{i+1}'] = (g, 3)
for i, g in enumerate(a_gruppi(tutti('comparse/') + tutti('celebri/') + tutti('gente/') + tutti('ospiti/', ('pinocchio',)), 16)): X[f'g{i+1}'] = (g, 4)
for i, g in enumerate(a_gruppi(tutti('scena/', ('portale', 'insegnavento', 'letto', 'fulmine', 'fuoco', 'corde9', 'corpo9', 'manico9', 'pirolini9', 'sipario9', 'numeri', 'quadro', 'ritratto', 'tenda', 'quinta')), 16)): X[f'o{i+1}'] = (g, 4)
N = json.load(open('tools/arte/cartone/nomi30.json'))
for nome, (L, col) in X.items():
    rig = -(-len(L) // col); C = 2048 // col; V = Image.new('RGB', (C * col, C * rig), (236, 232, 222)); tot = 0
    for i, k in enumerate(L):
        a = im(k); z = min((C - 96) / a.width, (C - 96) / a.height, 4.2); a = a.resize((round(a.width * z), round(a.height * z)), Image.LANCZOS); V.paste(a, ((i % col) * C + (C - a.width) // 2, (i // col) * C + C - 44 - a.height), a)
    V.save(f'{D}/{nome}.jpg', quality=90); N[nome] = dict(col=col, righe=rig, z=6, scala=.4, nomi=L + [''] * (col * rig - len(L)), misure={k: [F[k][2], F[k][3], F[k][4] if len(F[k]) > 4 else F[k][2] // 2] for k in L}, alta={k: round(S[k][4] / (S[k][7] if len(S[k]) > 7 else 4) * 1.1, 1) for k in L}); print(nome, rig, len(L), end=' | ')
open('tools/arte/cartone/nomi30.json', 'w').write('{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in N.items()) + '\n}\n')
