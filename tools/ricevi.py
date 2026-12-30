"""Estrae i file messi in un PNG da spedisci.py (serve a portare qui i disegni preparati fuori, senza perdite)."""
import glob, os, struct, sys
from PIL import Image
import numpy as np
def apri(png, dove):
    b = np.asarray(Image.open(png).convert('RGB')).tobytes(); n = struct.unpack('>I', b[:4])[0]; b = b[4:4 + n]; p = 0; L = []; os.makedirs(dove, exist_ok=True)
    while p < len(b):
        a, k = struct.unpack('>HI', b[p:p + 6]); p += 6; nome = b[p:p + a].decode(); p += a; open(os.path.join(dove, os.path.basename(nome)), 'wb').write(b[p:p + k]); p += k; L.append(nome)
    return L
if __name__ == '__main__':
    f = sys.argv[2] if len(sys.argv) > 2 else max(glob.glob('/tmp/claude-tool-results/*/*Higgsfield-blob*.png'), key=os.path.getmtime); L = apri(f, sys.argv[1]); print(len(L), 'file', L[:6])
