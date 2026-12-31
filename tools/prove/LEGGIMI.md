# Script per guardare il gioco mentre si lavora

Servono Node, Playwright (con Chromium) e Python con Pillow. Le foto finiscono in `/tmp/shots`.

- `bash tools/prove/controlla.sh`: costruisce il gioco e controlla la sintassi. Da lanciare dopo ogni modifica.
- `tel.mjs`: apre il gioco in un telefono finto e dà i comandi `vai(scena)`, `passi(n, k => ['a'])`, `vaiA(x, y)`, `libero()` e `foto(nome, funzione, selettore)`. Tutti gli altri partono da qui.
- `node tools/prove/visita.mjs 16 0 4 4`: fotografa i cerchi da 0 a 4, quattro punti per ogni tappa, a 16 bit (oppure 8). Poi `python3 tools/prove/mosaico.py /tmp/vis16 0 1` mette tutto in `/tmp/z.jpg`.
- `pads.mjs`, `sovr.mjs`: tutti i pad, in piedi e sdraiati, e controllo che i tasti non si sovrappongano.
- `sk.mjs`: copertine del cabinato. `barre.mjs`: barra in alto. `acqua.mjs`: acqua. `mira.mjs`: mira e colpo caricato.
- `cons.mjs`: schede e consigli. `sup.mjs`: super mosse. `par.mjs`: partite. `gui.mjs`: guida. `int.mjs`: intervista.
- `python3 tools/prove/ventaglio.py 3 560 0 6`: affianca le foto da 0 a 6 in tre colonne larghe 560 e scrive `/tmp/z.jpg`.
- `mira18.mjs`: pose di chi mira, nelle tre grafiche. `tinte.mjs`: abiti della bottega in 2.5D. `luci18.mjs`: luci attorno ai riquadri sul telefono con la fascia in alto. `prima18.mjs`: scelta della grafica dopo un aggiornamento.
- `viaggi.mjs 32 240 stige`: il pilota automatico fa un viaggio (nuoto, volo, binari) e lo fotografa in `/tmp/via32`. `pad17.mjs`, `cop17.mjs`, `cart17.mjs`: pad con la levetta, copertine nuove, cartoline.
- `nuovi23.mjs [8|16|32] [gruppo…]`: novità della 0.1.23, gruppi `spot sipario gara trovate orme giornale mimo`, foto in `/tmp/n23`. `tel23.mjs`: le stesse sul telefono, in piedi e sdraiato. `tre23.mjs`: l'inizio della selva in 3D su tre forme di schermo.
- `eroe24.mjs cosa [8|16|32] [dante|bea|virgilio]`: il personaggio su misura, tutto in un foglio. Cosa: `teste pose cappelli visi colori volti`. `sarto24.mjs`: la schermata «Il tuo eroe» e i tempi. `gioco24.mjs`: lo stesso personaggio in partita. `scelta24.mjs`: le tre caselle della grafica, misurando che si muovano.
- **3D (0.1.25)**: prima `bash tools/prove/tre_ok.sh /tmp/t25` (costruisce in quella cartella e controlla la sintassi). Poi, dando la cartella: `tre25.mjs` momenti della selva, `livelli25.mjs [selva1 vento2 …]` tutti i livelli, `mosse25.mjs` colpi, cambio e poteri a istanti, `bestie25.mjs lupa tronco …` nemici da vicino, `capi25.mjs minosse caronte` capi al lavoro, `intro25.mjs` prologo e titolo, `ui25.mjs` interfaccia. Le foto finiscono in `/tmp`.
