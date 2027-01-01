"""Mette i fogli del cartone in assets/cartone e scrive cartone.json. uso: python3 tools/arte/cartone/unisci.py CARTELLA   (c0…c3.webp/json, s0.webp, t0.webp)"""
import json, os, shutil, sys
A = sys.argv[1]; D = 'assets/cartone/'; F = []; J = {}
def metti(src, nome): shutil.copy(f'{A}/{src}.webp', D + nome + '.webp'); F.append(nome); return len(F) - 1
for src, nome in (('c0', 'eroi'), ('c1', 'selva'), ('c2', 'volti'), ('c3', 'luna')):
    if not os.path.exists(f'{A}/{src}.webp'): continue
    i = metti(src, nome); J.update({k: [i, *v] for k, v in json.load(open(f'{A}/{src}.json')).items()})
i = metti('s0', 'sfondo_selva'); J['sfondi/selva'] = J['sfondi/selva3'] = [i, 0, 0, 1600, 900, 0, 0, 5]
i = metti('t0', 'terra_selva'); J['_terra30_selva'] = [i, 0, 0, 800, 350, 0, 0, 5]
F.append('font30'); J['_font30'] = [len(F) - 1, 0, 0, 1024, 320, 0, 0, 8]
json.dump({'fogli': F, 'f': J}, open(D + 'cartone.json', 'w'), separators=(',', ':')); print(len(J), F)
