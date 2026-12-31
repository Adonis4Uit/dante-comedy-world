# 6. Il motore in 3D

Il gioco in 3D è una pagina a parte (`tre.html`) scritta da zero su **WebGL 2**. WebGL è la porta che il browser apre sulla scheda grafica. Unreal fa la stessa cosa con milioni di righe di codice; qui ce ne sono poche, e fanno solo quello che serve a noi.

## L'idea in quattro passi
1. **Scolpire.** Le forme non arrivano da un programma di modellazione: sono formule.
2. **Mandarle alla scheda grafica** come triangoli.
3. **Illuminarle** sessanta volte al secondo.
4. **Far girare un mondo** di cose solide attorno al giocatore.

## Lo scultore (`scultore.js`)
Una forma è una funzione che, dato un punto, dice quanto è lontano dalla superficie (negativo se è dentro). Si chiama campo di distanza.
```js
scolpisci({ f: [uovo(0, .29, 0, .27, .31, .27), palla(.13, .19, .16, .11)], col: '#f0b088', liscio: .42, k: .09 })
```
- `palla`, `uovo`, `osso` (capsula che si assottiglia), `scatola`, `ciambella`, `cono`;
- `k` fonde le forme come creta: è il motivo per cui le guance di Dante sembrano pelle e non due sfere;
- `via(...)` scava, `due(...)` fa la copia a specchio, `pie` fa le pieghe dei vestiti, `sfuma` cambia colore dall'alto in basso;
- la superficie si trova con una griglia: dove il segno cambia nasce un vertice, spostato nel punto giusto (*surface nets*).

Ogni pezzo si scolpisce una volta sola e poi si riusa: `pezzo9(nome, fn)`.

## Forme veloci (`forme.js`)
Zolle di terra, casse smussate, tubi lungo una curva, acqua, e le scritte in 3D ricavate dal font a otto punti del gioco.

## La resa (`resa.js`)
Ogni fotogramma:
1. **Ombre**: si guarda la scena dalla parte della luna e si scrive quanto è lontana ogni cosa. L'inquadratura si sposta a passi interi, così le ombre non tremano.
2. **Scena**: ogni punto riceve luce diretta, luce del cielo dall'alto e del terreno dal basso, fino a otto lampade, un bordo chiaro e la nebbia. Le terre sono immagini proiettate da tre lati, così non si stirano.
3. **Copie**: erba, funghi e sassi si disegnano a gruppi di centinaia in una volta.
4. **Cielo dipinto**, acqua o lava, scintille.
5. **Sviluppo**, come una foto: bagliori, esposizione, curva da cinema (ACES), contrasto, bordo scuro.
6. In più, quando serve: grandi pixel, colori contati, occhialini rossi e blu. I quadretti sono sempre quadrati, 180 sul lato corto, qualunque forma abbia lo schermo (0.1.23: prima erano 320×180 fissi e sul telefono in piedi uscivano righe). Foto di controllo: `node tools/prove/tre23.mjs`.

I colori si dipingono a occhio e poi si convertono in luce vera prima dei conti. I valori dei materiali vanno da 0 a 1: sopra 1 vengono tagliati.

Tre qualità: leggera, normale, bellissima. Se il dispositivo fatica, la nitidezza scende da sola.

## Il mondo (`mondo.js`)
Le cose solide sono blocchi con pianta tonda o quadrata, altezza e giro. `Livello` offre i mattoni:
| | |
|---|---|
| `L.zolla(x, y, z, a, b, h)` | un pezzo di terra |
| `L.cassa(...)` | un blocco |
| `L.pianta(nome, ...)` | un arredo |
| `L.semina(nome, zolla, quante)` | tante copie sparse, lontane dal sentiero |
| `L.luce(...)`, `L.acqua(...)` | luce, acqua o lava |
| `L.metti(cosa)` | qualunque oggetto con `passo(dt)` e `disegna()` |
| `L.zone` | «quando ci passi, succede questo» |
| `L.via` | la strada: la camera guarda avanti lungo questi punti |

## Chi si muove (`eroi.js`, `figure.js`)
Una figura è una lista di pezzi, ognuno col perno nella sua giuntura. Le animazioni sono funzioni seno: la gamba va avanti, il braccio opposto indietro, il busto oscilla. `posaFigura` riceve uno stato (`v` velocità, `aria`, `colpo`, `umore`…) e posa tutto.

La camera segue alle spalle, si accorcia se c'è un muro, guarda avanti lungo il sentiero, e quello che le passa troppo vicino diventa trasparente a puntini.

## I livelli
Registrati in `LIVELLI`: `selva`, `acheronte`, `vento`, `scalata`, `stelle`, `corsa`, `piazza`, `casa`, `titolo`, `titoloprima`. Ognuno ha `luce()`, `costruisci(L, G)`, e se serve `inizio`, `passo`, `camera`.

**L'inizio della selva (0.1.25).** Si parte subito in 3D a tutto tondo (`inizio3()`), con un cancello che la manovella apre. L'inizio di prima, visto di lato e a pixel, resta nelle opzioni (LA SELVA COMINCIA: PIATTA).

## L'aspetto nuovo (0.1.25)
| Cosa | Dove | Come |
|---|---|---|
| Piante dipinte | `verde.js` | foglie, felci, fiori e cespugli sono immagini su fogli curvi; ondeggiano, si piegano quando passa un eroe, da lontano si diradano |
| Querce | `avanti/quercia*`, `mondo.js` | tronco modellato, chioma di `verde.js` |
| Terreno | `mettiMappa` in `resa.js` | una mappa del livello vista dall'alto dice dove passa il sentiero e dove fa ombra: erba, terra e sassi si mescolano, con rilievo |
| Acqua | `resa.js` | riflette il cielo dipinto, schiuma ai bordi |
| Scintille, fumo, foglie | `effetti.js` | fogli di immagini animate, scie, onde a terra, segni che restano |
| Prologo | `apertura.js` | la fuga nella selva fino all'orlo; un tocco lo salta |
| Titolo | `logo.js`, `dati/lettere.json` | lettere in 3D ricavate da un carattere vero con `tools/arte/lettere.py` |

## Interfaccia (`ui.js`, `stile.css`)
Cuori, dialoghi e menu sono normale HTML sopra alla tela: testo sempre nitido e facile da adattare al telefono. Rifatta da zero nella 0.1.25:
- **in alto** il ritratto con la vita, i fiorini e le pagine; a destra il tasto MENU, che c'è sempre;
- **gli avvisi** stanno tutti in una colonna sola (`.avvisi`), uno sotto l'altro: non si coprono mai;
- **i comandi del telefono**: la levetta nasce dove si appoggia il pollice; i tasti hanno icone dipinte (`tre/dati/u_*.webp`), quello del cambio mostra la faccia dell'altro, quello del potere si riempie come un anello;
- nel CSS `url(u:nome)` diventa l'immagine `u_nome.webp` chiusa nella pagina.

## Salvataggio
Chiave `dcw3` nella memoria del browser: livelli fatti, fiorini, pagine, mobili, opzioni.

## Costruire e provare
```
python3 tools/tre.py            # museo/tre.html, tre-dati.js, tre-eroi.js
bash tools/prove/tre_ok.sh /tmp/x  # costruisce da un'altra parte e controlla la sintassi
node tests/tre.mjs              # tredici prove, con un pilota che gioca davvero
node tools/foto3d.mjs /tmp/foto # venti fotografie
```
Foto veloci: `tre25.mjs` (momenti della selva), `livelli25.mjs` (tutti i livelli), `mosse25.mjs` (colpi e poteri a istanti), `bestie25.mjs` (nemici), `intro25.mjs`, `ui25.mjs` in `tools/prove/`.

Con `#prova` nell'indirizzo c'è l'oggetto `T3`: `T3.G.apri('selva')`, `T3.passo(1/60)`, `T3.disegna()`.

## Quanto pesa
Fra 250 e 900 mila triangoli per fotogramma (le piante lontane si diradano). I conti della fisica prendono meno di un decimo di millisecondo per passo. Resta da misurare su telefoni veri.
