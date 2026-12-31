# 5. Tutto quello che sta attorno al gioco

## Il cabinato (`pelle.js`, `main.js`)
La pagina disegna una cornice da sala giochi: insegna sopra, schermo al centro, pannello dei tasti sotto (telefono in piedi) o ai lati (sdraiato). `fit()` calcola tutte le misure. Le **luci** attorno sono una tela a parte (`luci9`), in punti della pagina: sui telefoni con la fascia in alto va tolta una volta sola, altrimenti si spostano (`tests/luci.mjs` controlla).

- **Diciassette copertine** (`SKIN`): titolo, disegno, luci e aria che si muove. Ogni copertina ha tre tagli: normale, larga, alta. Quelle in più stanno in `copertine.js`.
- Le luci si accendono dove si vuole: tutto, solo in basso, da nessuna parte.

## Il cabinato del computer (`sala.js`, dalla 0.1.22)
Solo dove non si gioca con le dita. Attorno allo schermo c'è un'illustrazione per copertina, `pc-<id>.webp`, con un rettangolo scuro al centro. `PC9` dice dove sta quel rettangolo (lo misura `tools/arte/sale.py`): `sala9` stira solo i bordi con `border-image`, così le figure non si deformano a nessuna misura.
- Misure in `MISURE`: ottimale (quella di serie), piccola, media, grande, molto grande, tutto lo schermo. Una per la finestra (`save.misura`) e una per lo schermo intero (`save.misuraP`).
- Tasti in `tastiSala`: F, + e -, F9. L'interruttore è `interruttore9`, il foglio di calcolo è `capo9`.
- `ORA9` tinge la stanza con l'ora del computer. `scriviLegenda` abbassa i tasti premuti.
- Una copertina nuova senza il suo `pc-<id>.webp` mostra solo il colore di fondo: va disegnata e misurata con `tools/arte/sale.py`.

## Venti controller (`pad.js`)
Ogni pad è una riga di `PADS`: nome, materiale (`t`), comando di sinistra (`s`: croce, frecce, leva, disco, pomello, timone…) e posizione dei tasti. I tasti cambiano disegno con chi guida e, nei menu, dicono cosa fanno (`etichette()`). Si cambiano col tondo «Pad» mentre il gioco aspetta.

## La barra in alto (`barra.js`)
Quattro disposizioni e sette vestiti. Sul telefono in piedi può stare fuori dallo schermo, così non copre niente.

## I messaggi (`messaggi.js`)
Regola di casa: **niente testo sopra al gioco**. Quindi:
| Cosa | Dove |
|---|---|
| Battute brevi | fumetto con la faccia di chi parla, fuori dai piedi |
| Testi importanti | fascia nera, o una scheda che ferma il gioco |
| Novità | avviso in alto, uno alla volta |

`consigli.js` decide **quando** parlare, in base alla difficoltà: super facile dice tutto, difficile non dice niente.

## Quadri, guida, borsa
`quadri.js` ha i pezzi comuni: tasti disegnati, testo coi tasti dentro (`{b}` diventa il tasto giusto per tastiera, dita o gamepad), facce. `rapida.js` ha la borsa veloce e la guida a pagine.

## Le opzioni
Ogni opzione è una chiave di `save`. I valori di partenza sono tutti in `OPZ_BASE` (`scenes.js`): «Torna al predefinito» rimette quelli. **Un'opzione nuova va aggiunta lì**, altrimenti non si può ripristinare.

## Regole
- Provare sempre a 360 e 390 punti in piedi, sdraiato, tablet e 1280×720.
- I tasti non coprono mai il gioco o i testi (`tests/telefono.mjs`).
- Nei pulsanti e nei menu niente emoji: disegni.
