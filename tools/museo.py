"""Museo delle versioni: prende dalla storia di git le prime versioni del gioco, così com'erano, e le mette in museo/. Cambia solo il nome del salvataggio (per non toccare quello vero) e aggiunge il cartello per uscire."""
import os, re, subprocess
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.makedirs(R + '/museo', exist_ok=True)
SALE = {'010': '87586c6', '011': 'bec5303', '012': 'd6e85a2'}
CARTELLO = '<a href="index.html" style="position:fixed;z-index:2147483647;top:env(safe-area-inset-top,0);left:50%;transform:translateX(-50%);background:#000;color:#f8d838;font:bold 13px/1 monospace;padding:9px 14px;border:2px solid #f8d838;border-top:0;text-decoration:none;opacity:.86">MUSEO · VERSIONE %s · ESCI</a>'
for n, c in SALE.items():
    h = subprocess.run(['git', 'show', f'{c}:index.html'], cwd=R, capture_output=True, text=True, check=True).stdout
    assert "'dcw1'" in h; h = h.replace("'dcw1'", f"'dcw-museo-{n}'"); v = '.'.join(n); assert h.count('</body>') == 1
    h = h.replace('</body>', CARTELLO.replace('%s', v) + '\n</body>'); h = re.sub(r'<title>.*?</title>', f'<title>Dante Comedy World {v} · Museo</title>', h, count=1); open(f'{R}/museo/museo-{n}.html', 'w').write(h); print(n, len(h) // 1024, 'KB')
