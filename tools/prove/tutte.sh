#!/bin/bash
# Lancia tutte le prove, tre alla volta, e dice solo quelle che non vanno. DCW_LINGUA=en per farle in inglese. bash tools/prove/tutte.sh [cartella] [nomi…]
cd "$(dirname "$0")/../.."; D=${1:-/tmp/prove}; shift; mkdir -p "$D"; rm -f "$D"/*.log
L=${*:-$(ls tests/*.mjs | xargs -n1 basename | sed 's/.mjs//' | grep -v "comune\|foto_\|percorso\|^tre$\|telefono3d")}
echo $L | tr ' ' '\n' | xargs -P 3 -I{} sh -c 'timeout 900 node tests/{}.mjs > '"$D"'/{}.log 2>&1; echo $? >> '"$D"'/{}.log'
# Quelle che non vanno si rifanno da sole: con tre browser insieme i tocchi a volte arrivano tardi.
male() { [ "$(tail -1 $1)" = 0 ] && ! grep -q "NON VA" $1 && return 1; return 0; }
for f in "$D"/*.log; do if male $f; then timeout 900 node tests/$(basename $f .log).mjs > $f 2>&1; echo $? >> $f; fi; done
for f in "$D"/*.log; do male $f && echo "== $(basename $f .log): $(grep -m2 'NON VA\|Error' $f | cut -c1-240) [$(tail -1 $f)]"; done; echo "provate: $(ls "$D"/*.log | wc -l)"
