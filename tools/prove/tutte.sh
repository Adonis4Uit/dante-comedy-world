#!/bin/bash
# Lancia tutte le prove, tre alla volta, e dice solo quelle che non vanno. DCW_LINGUA=en per farle in inglese. bash tools/prove/tutte.sh [cartella] [nomi…]
cd "$(dirname "$0")/../.."; D=${1:-/tmp/prove}; shift; mkdir -p "$D"; rm -f "$D"/*.log
L=${*:-$(ls tests/*.mjs | xargs -n1 basename | sed 's/.mjs//' | grep -v "comune\|foto_\|percorso\|^tre$\|telefono3d")}
echo $L | tr ' ' '\n' | xargs -P 3 -I{} sh -c 'timeout 900 node tests/{}.mjs > '"$D"'/{}.log 2>&1; echo $? >> '"$D"'/{}.log'
for f in "$D"/*.log; do [ "$(tail -1 $f)" = 0 ] && ! grep -q "NON VA" $f || echo "== $(basename $f .log): $(grep -m2 'NON VA\|Error' $f | cut -c1-240) [$(tail -1 $f)]"; done; echo "provate: $(ls "$D"/*.log | wc -l)"
