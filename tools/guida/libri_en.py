"""Che cosa resta da tradurre nei libri: confronta i pezzi di testo del libro italiano e di quello costruito coi dati inglesi (quelli uguali nei due sono scritti a mano nei libri, e vanno in lingue/libri-en.json).
uso: python3 tools/guida/libri_en.py /tmp/libri /tmp/libri_en [prendi FILE]   «prendi» legge righe «numero|inglese» (numero dell'elenco in /tmp/lingue/libri.txt; = vuol dire uguale)"""
import sys, json, os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = R + '/lingue/libri-en.json'; L = json.load(open(P)) if os.path.exists(P) else {}; V = re.search(r"VERSIONE = '([0-9.]+)'", open(R + '/src/core.js').read())[1]  # nel file la versione si scrive {V}
T = []
for n in ('manuale', 'guida'):
    a = json.load(open(f'{sys.argv[1]}/{n}.nodi.json')); b = set(json.load(open(f'{sys.argv[2]}/{n}.nodi.json')))
    for t in a:
        if t in b and t not in L and t.replace(V, '{V}') not in L and t not in T: T.append(t)
os.makedirs('/tmp/lingue', exist_ok=True)
if len(sys.argv) > 4:
    T = json.load(open('/tmp/lingue/libri.json')); n = 0
    for r in open(sys.argv[4]).read().split('\n'):
        m = re.match(r'(\d+)\|(.*)$', r)
        if m: L[T[int(m[1])]] = T[int(m[1])] if m[2] == '=' else m[2]; n += 1
    json.dump(dict(sorted(L.items())), open(P, 'w'), ensure_ascii=False, indent=0); print('presi', n, 'in tutto', len(L))
else:
    json.dump(T, open('/tmp/lingue/libri.json', 'w'), ensure_ascii=False); open('/tmp/lingue/libri.txt', 'w').write('\n'.join(f'{i}|{t}' for i, t in enumerate(T))); print('mancano', len(T), 'pezzi,', sum(map(len, T)), 'caratteri')
