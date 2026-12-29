"""Ricostruisce i PNG in assets/ da un pacchetto di sprite (indici di colore compressi)."""
import base64, json, lzma, os, sys
from PIL import Image
import numpy as np
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
def unpack(b64):
    raw = lzma.decompress(base64.b64decode(b64)); cut = raw.index(b'\n'); H = json.loads(raw[:cut]); p = cut + 1
    pal = np.array(H['pal'], np.uint8)
    for name, w, h in H['files']:
        a = pal[np.frombuffer(raw[p:p + w * h], np.uint8).reshape(h, w)]; p += w * h
        f = os.path.join(root, name.replace('__', '/') + '.png'); os.makedirs(os.path.dirname(f), exist_ok=True)
        Image.fromarray(a).save(f, optimize=True)
    m = os.path.join(root, 'ancore.json'); old = json.load(open(m)) if os.path.exists(m) else {}
    old.update(H['meta']); json.dump(old, open(m, 'w'), indent=0, sort_keys=True); print(len(H['files']), 'immagini')
unpack(sys.stdin.read())
