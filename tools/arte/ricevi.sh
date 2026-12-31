#!/bin/bash
# prende l'ultimo pacchetto PNG largo 512 e lo mette in $1
f=$(python3 - <<'P'
import glob,os,re
from PIL import Image
for f in sorted((f for f in glob.glob('/tmp/claude-tool-results/**/*.png',recursive=True) if re.search('higgsfield.*blob',f,re.I)),key=os.path.getmtime,reverse=True):
    if Image.open(f).size[0]==512: print(f); break
P
); python3 tools/ricevi.py $1 $f
