#!/bin/bash
# Fa manuale e guida strategica (PDF), le pagine da sfogliare e la pagina web. uso: bash tools/guida/libri.sh [uscita]   → <uscita>/dcw-manual
# Servono: le foto del sito in $FOTO (node tools/foto.mjs e tools/foto3d.mjs) e, se sono cambiati i livelli, MAPPE=1 per rifotografare le mappe.
set -e; cd "$(dirname "$0")/../.."; export DATI=${DATI:-/tmp/guida} LIBRI=${LIBRI:-/tmp/libri} FOTO=${FOTO:-/tmp/foto}; U=${1:-/tmp/uscita_libri}/dcw-manual
[ -n "$MAPPE" ] || [ ! -f "$DATI/mappe.json" ] && node tools/guida/mappe.mjs "$DATI" > /dev/null; [ -n "$VELOCE" ] || rm -rf "$LIBRI"; mkdir -p "$LIBRI"; node tools/guida/dati.mjs "$DATI" > /dev/null
python3 tools/guida/manuale.py; python3 tools/guida/strategica.py; node tools/guida/stampa.mjs "$LIBRI" manuale:A5 guida:A4
rm -rf "$U"; mkdir -p "$U/p" "$U/caratteri"; cp tools/guida/caratteri/{grenze-gotisch-latin-900-normal,alegreya-sans-latin-400-normal,alegreya-sans-latin-800-normal}.woff2 "$U/caratteri/"; cp assets/hd/scena/logo.webp "$U/logo.webp"
cp "$LIBRI/manuale.pdf" "$U/dante-comedy-world-manuale.pdf"; cp "$LIBRI/guida.pdf" "$U/dante-comedy-world-guida-strategica.pdf"
python3 tools/guida/pagina.py "$U"; du -sh "$U"
