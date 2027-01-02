"""Mette i fogli del cartone in assets/cartone e scrive cartone.json. uso: python3 tools/arte/cartone/unisci.py CARTELLA   (c0…c3.webp/json, s0.webp, t0.webp)"""
import json, os, shutil, sys
A = sys.argv[1]; D = 'assets/cartone/'; F = []; J = {}
def metti(src, nome): shutil.copy(f'{A}/{src}.webp', D + nome + '.webp'); F.append(nome); return len(F) - 1
for src, nome in (('c0', 'eroi'), ('c1', 'selva'), ('c2', 'volti'), ('c3', 'luna'), ('cv', 'virgilio31')):
    if not os.path.exists(f'{A}/{src}.webp'): continue
    i = metti(src, nome); J.update({k: [i, *v] for k, v in json.load(open(f'{A}/{src}.json')).items()})
J.pop('virgilio/fermo0#2', None)   # da fermo ha la lanterna in mano: la posa a braccia conserte non torna più (0.1.31)
i = metti('s0', 'sfondo_selva'); J['sfondi/selva'] = J['sfondi/selva3'] = [i, 0, 0, 1600, 900, 0, 0, 5]
i = metti('t0', 'terra_selva'); J['_terra30_selva'] = [i, 0, 0, 800, 350, 0, 0, 5]
F.append('font30'); J['_font30'] = [len(F) - 1, 0, 0, 1024, 320, 0, 0, 8]
PIGRI = len(F)   # da qui in poi i fogli si aprono solo quando servono
for src, nome in (('c4', 'nemici'), ('c5', 'boss'), ('c6', 'gente'), ('c7', 'celebri'), ('c8', 'oggetti'), ('c9', 'oggetti2'), ('ca', 'ritratti'), ('cb', 'gemma'), ('cc', 'icone'), ('cd', 'titolo'), ('ce', 'sigla'), ('cf', 'tagli'), ('cg', 'rimasti'), ('ch', 'grammofono'), ('ci', 'torta'), ('cl', 'sveglia'), ('cm', 'gag'), ('cn', 'colpi'), ('co', 'passerelle'), ('cp', 'abiti'), ('cq', 'cose'), ('cr', 'rifatti'), ('cs', 'pedane'), ('cu', 'meteo31'), ('cx', 'logo31'), ('cz', 'gag33')):
    if not os.path.exists(f'{A}/{src}.webp'): continue
    i = metti(src, nome); J.update({k: [i, *v] for k, v in json.load(open(f'{A}/{src}.json')).items()})
# I terreni degli altri cerchi (terre30.py): 38 righe di bordo, di cui 10 sopra al piano, e 32 di muro. Uno per foglio: se ne apre uno alla volta.
for n in sorted(os.listdir(f'{A}/te')) if os.path.isdir(f'{A}/te') else []:
    k = n[:-5]; shutil.copy(f'{A}/te/{n}', D + 'terra_' + n); F.append('terra_' + k); J['_terra30_' + k] = [len(F) - 1, 0, 0, 800, 350, 0, 50, 5]
# Gli sfondi: uno per foglio, 1280x720 (quattro punti per punto). Quello della Selva è nel suo foglio, più fine.
for n in sorted(os.listdir(f'{A}/sf')) if os.path.isdir(f'{A}/sf') else []:
    k = n[:-5]; shutil.copy(f'{A}/sf/{n}', D + 'sf_' + n); F.append('sf_' + k); J['sfondi/' + k] = [len(F) - 1, 0, 0, 1280, 720, 0, 0, 4]
# Copertine dei capitoli, super mosse e altre scene intere: <cartella>__<nome>.webp, 1280x720.
for n in sorted(os.listdir(f'{A}/qu')) if os.path.isdir(f'{A}/qu') else []:
    k = n[:-5]; shutil.copy(f'{A}/qu/{n}', D + 'qu_' + n); F.append('qu_' + k); J[k.replace('__', '/')] = [len(F) - 1, 0, 0, 1280, 720, 0, 0, 4]
json.dump({'fogli': F, 'pigri': PIGRI, 'f': J}, open(D + 'cartone.json', 'w'), separators=(',', ':')); print(len(J), F)
