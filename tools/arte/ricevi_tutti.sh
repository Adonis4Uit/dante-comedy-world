#!/bin/bash
# prende tutti i pacchetti PNG larghi 512 arrivati negli ultimi N minuti (default 15) e li rimette in $1; poi ricuce i pezzi nome.00, nome.01...
for f in $(find /tmp/claude-tool-results -iname '*higgsfield*blob*.png' -mmin -${2:-15} | sort); do python3 - "$f" <<'P' && python3 "$(dirname "$0")/../ricevi.py" "$1" "$f"
import sys
from PIL import Image
sys.exit(0 if Image.open(sys.argv[1]).size[0] == 512 else 1)
P
done
cd "$1" && for b in $(ls | grep -E '\.[0-9][0-9]$' | sed 's/\.[0-9][0-9]$//' | sort -u); do cat $b.[0-9][0-9] > $b; done; ls -la | awk '{print $5, $9}'
