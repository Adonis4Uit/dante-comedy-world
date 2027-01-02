#!/bin/bash
# Fa manuale e guida strategica (PDF), le pagine da sfogliare e la pagina web, in italiano e in inglese. uso: bash tools/guida/libri.sh [uscita] [it|en|tutte]   → <uscita>/dcw-manual
# Servono: le foto del sito in $FOTO (node tools/foto.mjs e tools/foto3d.mjs), quelle in inglese in $FOTO_EN (le stesse con DCW_LINGUA=en; se mancano si usano le italiane) e, se sono cambiati i livelli, MAPPE=1 per rifotografare le mappe.
# L'inglese: i testi del gioco arrivano da lingue/en.json, quelli scritti nei libri da lingue/libri-en.json. Che cosa manca: python3 tools/guida/libri_en.py $LIBRI ${LIBRI}_en
set -e; cd "$(dirname "$0")/../.."; export DATI=${DATI:-/tmp/guida} LIBRI=${LIBRI:-/tmp/libri} FOTO=${FOTO:-/tmp/foto}; U=${1:-/tmp/uscita_libri}/dcw-manual; QUALI=${2:-tutte}
[ -n "$MAPPE" ] || [ ! -f "$DATI/mappe.json" ] && node tools/guida/mappe.mjs "$DATI" > /dev/null
# foto dello scatto (dalla prova); i tre in posa sono disegni: assets/fumetto/posa-*.webp
[ -f "$FOTO/sc_32_dante_super.png" ] || node tests/scatto.mjs "$FOTO" > /dev/null
# le risate della 0.1.27: le foto le fa la prova, in tutte e due le lingue
[ -f "$FOTO/n27/posta.png" ] || node tests/nuove27.mjs "$FOTO/n27" 32 > /dev/null
[ -f "$FOTO/n29/scarpe.png" ] || node tests/nuove29.mjs "$FOTO/n29" 32 > /dev/null  # le sorprese della 0.1.29
[ -f "$FOTO/n30/sveg2.png" ] || node tools/prove/foto30.mjs "$FOTO/n30" > /dev/null  # il cartone della 0.1.30
[ -n "$FOTO_EN" ] && [ ! -f "$FOTO_EN/n30/sveg2.png" ] && { mkdir -p "$FOTO_EN"; DCW_LINGUA=en node tools/prove/foto30.mjs "$FOTO_EN/n30" > /dev/null; }
[ -f "$FOTO/n31/tivu.png" ] || node tools/prove/foto31.mjs "$FOTO/n31" > /dev/null  # la 0.1.31
[ -n "$FOTO_EN" ] && [ ! -f "$FOTO_EN/n31/tivu.png" ] && { mkdir -p "$FOTO_EN"; DCW_LINGUA=en node tools/prove/foto31.mjs "$FOTO_EN/n31" > /dev/null; }
[ -f "$FOTO/n33/voto-1.png" ] || node tests/nuove33.mjs "$FOTO/n33" > /dev/null  # la 0.1.33
[ -n "$FOTO_EN" ] && [ ! -f "$FOTO_EN/n33/voto-1.png" ] && { mkdir -p "$FOTO_EN"; DCW_LINGUA=en node tests/nuove33.mjs "$FOTO_EN/n33" > /dev/null; }
[ -f "$FOTO/pacchi27.png" ] || node tools/prove/tasti27.mjs "$FOTO" > /dev/null
[ -n "$FOTO_EN" ] && [ ! -f "$FOTO_EN/pacchi27.png" ] && DCW_LINGUA=en node tools/prove/tasti27.mjs "$FOTO_EN" > /dev/null
[ -n "$FOTO_EN" ] && [ ! -f "$FOTO_EN/n29/scarpe.png" ] && { mkdir -p "$FOTO_EN"; DCW_LINGUA=en node tests/nuove29.mjs "$FOTO_EN/n29" 32 > /dev/null; }
[ -n "$FOTO_EN" ] && [ ! -f "$FOTO_EN/n27/posta.png" ] && { mkdir -p "$FOTO_EN"; DCW_LINGUA=en node tests/nuove27.mjs "$FOTO_EN/n27" 32 > /dev/null; }
rm -rf "$U"; mkdir -p "$U"; cp assets/hd/scena/logo.webp "$U/logo-dcw.webp"  # il sito serve solo file nella stessa cartella, e i caratteri devono stare dentro la pagina
libro() { [ -n "$VELOCE" ] || rm -rf "$LIBRI"; mkdir -p "$LIBRI" "$DATI"; node tools/guida/dati.mjs "$DATI" > /dev/null; python3 tools/guida/manuale.py; python3 tools/guida/strategica.py; node tools/guida/stampa.mjs "$LIBRI" manuale:A5 guida:A4
  cp "$LIBRI/manuale.pdf" "$U/dante-comedy-world-$1.pdf"; cp "$LIBRI/guida.pdf" "$U/dante-comedy-world-$2.pdf"; python3 tools/guida/pagina.py "$U"; }  # non ripassarli con PyMuPDF: perde le sfumature
[ "$QUALI" = en ] || libro manuale guida-strategica
[ "$QUALI" = it ] || ( export DCW_LINGUA=en LIBRI=${LIBRI}_en; D0=$DATI; export DATI=${DATI}_en; [ -d "$FOTO_EN" ] && { mkdir -p "$FOTO_EN"; for f in "$FOTO"/*; do [ -e "$FOTO_EN/$(basename "$f")" ] || ln -s "$f" "$FOTO_EN/"; done; export FOTO=$FOTO_EN; }; mkdir -p "$DATI"; for f in "$D0"/*; do ln -sfn "$f" "$DATI/"; done; rm -f "$DATI/dati.json"; libro manual strategy-guide )
[ "$QUALI" = tutte ] && python3 tools/guida/libri_en.py "$LIBRI" "${LIBRI}_en"; du -sh "$U"
