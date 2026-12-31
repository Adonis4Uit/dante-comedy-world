#!/bin/bash
# costruisce il 3D in una cartella e controlla la sintassi: bash tools/prove/tre_ok.sh /tmp/t25
python3 "$(dirname "$0")/../tre.py" "$1" && python3 - "$1" <<'P' && node --check /tmp/tre_ok.js && echo "3D: sintassi ok"
import re,sys
h=open(sys.argv[1]+'/tre.html').read(); open('/tmp/tre_ok.js','w').write(h[h.rindex('<script>')+8:h.rindex('</script>')])
P
