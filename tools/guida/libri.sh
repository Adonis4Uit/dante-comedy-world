#!/bin/bash
# Fa manuale e guida strategica (PDF), le pagine da sfogliare e la pagina web. uso: bash tools/guida/libri.sh [uscita]   → <uscita>/dcw-manual
# Servono: le foto del sito in $FOTO (node tools/foto.mjs e tools/foto3d.mjs) e, se sono cambiati i livelli, MAPPE=1 per rifotografare le mappe.
set -e; cd "$(dirname "$0")/../.."; export DATI=${DATI:-/tmp/guida} LIBRI=${LIBRI:-/tmp/libri} FOTO=${FOTO:-/tmp/foto}; U=${1:-/tmp/uscita_libri}/dcw-manual
[ -n "$MAPPE" ] || [ ! -f "$DATI/mappe.json" ] && node tools/guida/mappe.mjs "$DATI" > /dev/null; [ -n "$VELOCE" ] || rm -rf "$LIBRI"; mkdir -p "$LIBRI"; node tools/guida/dati.mjs "$DATI" > /dev/null
# foto dello scatto (dalla prova) e dei tre eroi in 3D
[ -f "$FOTO/sc_32_dante_super.png" ] || node tests/scatto.mjs "$FOTO" > /dev/null
for q in "dante panico" "bea suona" "virgilio fermo"; do set -- $q; [ -f "$FOTO/e_$1.jpg" ] || { W=760 H=900 N=1 COL=1 LATO=.4 DI=2.5 node tools/prove/mosse26.mjs museo $q > /dev/null; cp /tmp/m26_$1_$2.jpg "$FOTO/e_$1.jpg"; }; done
python3 tools/guida/manuale.py; python3 tools/guida/strategica.py; node tools/guida/stampa.mjs "$LIBRI" manuale:A5 guida:A4
rm -rf "$U"; mkdir -p "$U"; cp assets/hd/scena/logo.webp "$U/logo-dcw.webp"  # il sito serve solo file nella stessa cartella, e i caratteri devono stare dentro la pagina
cp "$LIBRI/manuale.pdf" "$U/dante-comedy-world-manuale.pdf"; cp "$LIBRI/guida.pdf" "$U/dante-comedy-world-guida-strategica.pdf"  # non ripassarli con PyMuPDF: perde le sfumature
python3 tools/guida/pagina.py "$U"; du -sh "$U"
