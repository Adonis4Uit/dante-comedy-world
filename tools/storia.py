"""Scrive docs/STORIA.md: tutta la storia del gioco dal primo giorno, dalla versione più vecchia alla più nuova. Le novità arrivano da CHANGELOG.md, le date da git. Uso: python3 tools/storia.py"""
import os, re, subprocess
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
C = open(R + '/CHANGELOG.md').read(); P = re.split(r'^## (0\.\d+\.\d+)\s*$', C, flags=re.M)[1:]; V = [(P[i], P[i + 1].strip()) for i in range(0, len(P), 2)][::-1]
log = subprocess.run(['git', 'log', '--reverse', '--format=%h|%ad|%s', '--date=format:%d/%m/%Y'], cwd=R, capture_output=True, text=True).stdout.splitlines(); com = {}
for l in log:
    h, d, s = l.split('|', 2); m = re.match(r'(0\.1\.\d+):', s)
    if m: com[m[1]] = (h, d)
com['0.1.0'] = tuple(log[0].split('|')[:2]) if log else ('', '')
def titolo(t): m = re.match(r'\*\*(.+?)\*\*', t); return m[1].rstrip('.') if m else 'Prima parte giocabile'
o = ['# Storia di Dante Comedy World', '', 'Dal primo giorno a oggi, versione per versione, dalla più vecchia alla più nuova. Si legge come un diario: cosa è arrivato, e in che ordine.', '',
 '> Questo documento si genera da solo: `python3 tools/storia.py`. Le novità si scrivono in `CHANGELOG.md`.', '', '## Prima della prima versione', '',
 'Tutto parte da un poster: un gioco di piattaforme immaginario con Dante al posto dell\'eroe. Adonis vuole **un gioco suo, non una copia**: nome, personaggi, storia e disegni originali.', '',
 'Le scelte fatte allora, che valgono ancora:', '- **la storia**: Beatrice si annoia in Paradiso e scappa, Lucifero la rapisce, Dante (che sviene) scende a riprenderla con un Virgilio stufo del suo lavoro;',
 '- **i tre protagonisti**: Dante dal naso lungo e senza barba, Virgilio guida turistica, Beatrice bionda con l\'aureola e la chitarra elettrica usata come arma;', '- **8 bit veri**: 320×180 punti, pochi colori, quattro canali di suono;',
 '- **niente librerie**: un file solo che gira ovunque;', '- **non si butta via niente**: ogni aspetto vecchio resta e si può rimettere.', '', '## In una pagina', '', '| Versione | Data | In due parole | Commit |', '|---|---|---|---|']
for v, t in V: h, d = com.get(v, ('', '')); o.append(f'| [{v}](#{v.replace(".", "")}) | {d} | {titolo(t)} | `{h}` |')
o += ['', '## Come è cresciuto', '', '| Cosa | Prima volta | Oggi |', '|---|---|---|', '| Grafiche | 8 bit (0.1.0) | 8 bit, 16 bit (0.1.8), super 2.5D (0.1.16), 3D (0.1.21), 3D Advance in prova |', '| Livelli | 3 (0.1.0) | 10 cerchi in 30 tappe, 30 livelli Plus, 4 viaggi, 2 livelli di epoche, 5 livelli in 3D più corsa, piazza e casa |',
 '| Personaggi giocabili | 2 | Dante, Virgilio, Beatrice, Gemma |', '| Comandi sul telefono | croce e quattro tasti (0.1.1) | 20 pad (0.1.17) |', '| Copertine del cabinato | 1 (0.1.1) | 17 (0.1.17) |', '| App | Android, Windows, Linux, Mac dalla 0.1.1 | le stesse, più la versione web coi salvataggi (0.1.2) |', '| Trofei | 16 (0.1.1) | 226 |', '']
for v, t in V:
    h, d = com.get(v, ('', '')); t = re.sub(r'\s*È una versione di prova\.', '', t); t = re.sub(r'^### ', '#### ', t, flags=re.M); t = t.replace('**' + titolo(t) + '.**', '*' + titolo(t) + '.*', 1); o += [f'## {v}', '' + (f'{d} · commit `{h}`' if h else ''), '', t, '']
open(R + '/docs/STORIA.md', 'w').write('\n'.join(o).rstrip() + '\n'); print('STORIA.md', len(V), 'versioni', os.path.getsize(R + '/docs/STORIA.md') // 1024, 'KB')
