# 1. Panoramica

**In una riga:** due giochi in uno. Quello di sempre è un platform in 2D scritto su un canvas; quello nuovo è in 3D vero, su WebGL 2. Nessuno dei due usa librerie: niente Unity, niente Unreal, niente framework.

## Perché così
- **Un file solo.** `index.html` contiene codice, disegni e musica. Si apre anche con un doppio clic, senza rete.
- **Gira ovunque.** Browser, telefono, Windows, Linux e Mac aprono la stessa pagina. Le app sono contenitori sottili.
- **Si cambia in fretta.** Si modifica un file in `src/`, si lancia un comando, si ricarica.

## Le cartelle
| Cartella | Cosa c'è | Si modifica a mano? |
|---|---|---|
| `src/` | gioco in 2D, 70 moduli | sì |
| `tre/` | gioco in 3D, con `tre/dati/` (terre, cieli, ritratti) e `tre/avanti/` (modelli) | sì |
| `assets/` | disegni: 8 bit, `hd/` 16 bit, `super/` 2.5D, `pelle/` cornice | sì |
| `tools/` | script che costruiscono e controllano | sì |
| `tests/` | prove automatiche | sì |
| `android/`, `desktop/`, `linux/` | i contenitori | sì |
| `sito/` | modulo per il server e pagine | sì (le pagine le genera `tools/pagine.py`) |
| `dlc/` | pacchetti di casa | li genera `tools/dlc.py` |
| `museo/` | versioni vecchie e pacchetti di disegni | no, generata |
| `index.html`, `gestore.html`, `src/atlas.js` | il prodotto finito | no, generati |

## Dal codice al gioco
```
src/*.js  ──┐
assets/   ──┤ tools/build.py ──► index.html, gestore.html
            │ tools/super.py ──► museo/super-grafica.js   (disegni 2.5D)
            │ tools/copertine.py ► museo/copertine.js     (copertine in più)
            │ tools/museo.py ──► museo/museo-*.html, museo-immagini.js
tre/*.js  ──┴ tools/tre.py  ──► museo/tre.html, museo/tre-dati.js, museo/tre-eroi.js
```
`tools/build.py` fa quattro cose:
1. incolla tutti i PNG di `assets/` in un foglio unico e scrive `src/atlas.js` con le posizioni;
2. fa lo stesso coi disegni doppi di `assets/hd/`;
3. unisce i moduli nell'ordine scritto in `order`, togliendo `import` ed `export`;
4. infila tutto in una pagina.

**Conseguenza importante:** dopo l'unione c'è un solo spazio di nomi. Due `const` con lo stesso nome in due file diversi rompono il gioco. Il costruttore avvisa con «nome doppio».

## Il giro del tempo
Il gioco pensa a **60 passi al secondo fissi**, qualunque schermo ci sia. `giro()` in `main.js`:
1. misura quanto tempo è passato e lo mette da parte;
2. finché ce n'è per un passo intero chiama `stepInput()` e `stepApp()` (al massimo 5 passi, poi butta il resto: meglio rallentare che saltare);
3. disegna una volta sola.

Così la fisica è identica su un telefono a 60 Hz e su un monitor a 144.

## Le scene
Tutto quello che si vede è una **scena**: un oggetto con `step()` e `draw()`. Titolo, mappa, livello, bottega, minigioco. `go(() => new Scena())` cambia scena con il sipario. `app.scene` è quella attiva.

## I pacchetti accanto
Quattro file pesanti stanno fuori dalla pagina e si caricano solo se servono: `super-grafica.js`, `copertine.js`, `museo-immagini.js`, `personaggio.js` (i pezzi del tuo eroe). Il gioco li cerca prima accanto a sé, poi in `museo/`. Se mancano, continua senza.

## Numeri (0.1.25)
| | |
|---|---|
| Righe di codice | circa 13.200 in 2D e 1.500 in 3D, quasi tutte lunghe |
| Disegni a 8 bit | circa 1.270 |
| Disegni a 16 bit | 995 |
| Disegni 2.5D | 1.312 |
| Pezzi del tuo eroe | 299 |
| Brani originali | 35 |
| `index.html` | 19 MB, quasi tutti disegni |
| Gioco in 3D | 2 MB |
