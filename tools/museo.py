"""Museo delle versioni: prende dalla storia di git le prime versioni del gioco, così com'erano, e le mette in museo/. Cambia solo il nome del salvataggio (per non toccare quello vero) e aggiunge il cartello per uscire."""
import hashlib, json, os, re, subprocess
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.makedirs(R + '/museo', exist_ok=True)
SALE = {'010': '87586c6', '011': 'bec5303', '012': 'd6e85a2', '013': '8eda054', '014': '951311d', '015': 'ac58097', '016': 'abf0dd6', '017': '643cc3f', '018': 'de13462', '019': 'c298d69', '0110': '93dc53f', '0111': '7f32e8c', '0112': '8a0c00c', '0113': '7db320d', '0114': 'efb1a36', '0115': 'b4b74d8', '0116': 'bc856d4', '0117': '8594954', '0118': '43a0ccd', '0119': 'a5a792b', '0120': '4451c1e', '0121': '114d740', '0122': '83034a6', '0123': '67a24ab', '0124': 'aae6d0f', '0125': '218e9e9', '0126': '01cbf68', '0127': 'f4a8e64', '0128': 'c0c548e', '0129': '3166fc2', '0130': 'fb2fb5d', '0131': '3abf44a', '0132': '6e2578e'}
CARTELLO = '<a href="index.html" style="position:fixed;z-index:2147483647;top:env(safe-area-inset-top,0);left:50%;transform:translateX(-50%);background:#000;color:#f8d838;font:bold 13px/1 monospace;padding:9px 14px;border:2px solid #f8d838;border-top:0;text-decoration:none;opacity:.86">MUSEO · VERSIONE %s · ESCI</a>'
PAG = {}
for n, c in SALE.items():
    h = subprocess.run(['git', 'show', f'{c}:index.html'], cwd=R, capture_output=True, text=True, check=True).stdout
    assert "'dcw1'" in h; h = h.replace("'dcw1'", f"'dcw-museo-{n}'"); h = h.replace('name="claude:search"', 'name="description"'); h = h.replace("['CLAUDE', 'w']", "['ADONIS4U', 'w']").replace("['HIGGSFIELD', 'w']", "['ADONIS4U', 'w']"); h = h.replace("['ADONIS GAGLIARDI', 'y'], ['(ADONIS4U)', 'y']", "['ADONIS4U', 'y'], ['', 'y']").replace(' (ADONIS GAGLIARDI)', '').replace('ADONIS MICKAEL GAGLIARDI', 'ADONIS4U').replace('ADONIS GAGLIARDI', 'ADONIS4U');  # nei crediti c'è solo AdoniS4U, anche nelle versioni vecchie
    v = '0.1.' + n[2:]; assert h.count('</body>') == 1
    # Ogni sala ha il suo archivio e il suo codice: niente tocca la partita vera, neanche quella salvata sul sito.
    h = h.replace("'dcw1_codice'", f"'dcw-museo-{n}-codice'").replace("indexedDB.open('dcw-officina'", f"indexedDB.open('dcw-museo-{n}'")
    # Alla prima visita i livelli sono già tutti aperti: è una visita, non una partita.
    livelli = {'010': 3, '011': 3, '012': 3, '013': 6, '014': 6, '015': 6}.get(n, 10)
    h = h.replace('<script>', f"<script>try{{if(!localStorage.getItem('dcw-museo-{n}'))localStorage.setItem('dcw-museo-{n}','{{\"level\":{livelli}}}')}}catch(e){{}}</script>\n<script>", 1)
    h = h.replace('ap-logo30', 'ap-logo-cartone')   # il file ha cambiato nome nella 0.1.32
    h = h.replace('</body>', CARTELLO.replace('%s', v) + '\n</body>'); h = re.sub(r'<title>.*?</title>', f'<title>Dante Comedy World {v} · Museo</title>', h, count=1); PAG[n] = h
# Le immagini uguali in più versioni stanno una volta sola in museo-immagini.js: così il museo non pesa dieci mega in più a ogni versione.
IMG = re.compile(r'(?<!src=)(?<!href=)(?<!content=)"data:image/[a-z]+;base64,[A-Za-z0-9+/=]{6000,}"'); volte = {}
for h in PAG.values():
    for m in {hashlib.md5(x.encode()).hexdigest()[:12]: x for x in IMG.findall(h)}.items(): volte.setdefault(m[0], [0, m[1]])[0] += 1
comuni = {k: v[1] for k, v in volte.items() if v[0] > 1}
open(R + '/museo/museo-immagini.js', 'w').write('window.MUSEO_IMG={' + ',\n'.join(f'"{k}":{v}' for k, v in comuni.items()) + '};\n')
for n, h in PAG.items():
    def cambia(m): k = hashlib.md5(m[0].encode()).hexdigest()[:12]; return f'MUSEO_IMG["{k}"]' if k in comuni else m[0]
    q = IMG.sub(cambia, h)
    if 'MUSEO_IMG[' in q: q = q.replace('<script>', '<script src="museo-immagini.js"></script>\n<script>', 1)
    open(f'{R}/museo/museo-{n}.html', 'w').write(q); print(n, len(q) // 1024, 'KB')
print('immagini comuni', len(comuni), os.path.getsize(R + '/museo/museo-immagini.js') // 1024, 'KB')
