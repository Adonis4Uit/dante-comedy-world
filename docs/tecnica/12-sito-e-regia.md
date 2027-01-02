# Il sito e la Regia

Tutto quello che sta sotto `/dantecomedyworld`: le pagine, come si fanno e la dashboard che le gestisce.

## Le pagine

| Pagina | Indirizzo | Da dove nasce |
|---|---|---|
| Home, italiano e inglese | `/`, `/en` | `sito/home.html` si scrive a mano; `tools/guida/inglese.py` fa quella inglese con `lingue/casa-en.json`; `tools/guida/casa.py` prepara immagini e pagine |
| Catalogo (il vecchio `presentazione.html`) | `/presentazione.html`, `/catalogo`, `/presentation` | `tools/guida/catalogo.py` con `catalogo.css`, `catalogo.js`, `battute.py` |
| Libretto | `/libretto.html`, `/booklet` | `tools/guida/libretto.py` con `libretto.css`, `libretto.js`; fa anche i due PDF, uno da leggere e uno da piegare |
| Manuale e guida | `/manual`, `/manual-en` | `tools/guida/libri.sh`; il modello della pagina è `sito/dcw-manual.html` |
| Home di prima | `/oldhome1`, `/oldhome2` | `sito/home-prima.html`, `sito/home-due.html` |
| Presentazione e libretto di prima | `/presentazione-prima.html`, `/libretto-prima.html` | `tools/pagine.py` |
| Pagina smarrita | qualunque indirizzo che non esiste | `sito/regia/smarrita.html` |
| Regia | `/regia` | `python3 tools/regia.py CARTELLA`, da `sito/regia/` |
| Trailer | `trailer4.mp4`, `trailer4-en.mp4` | `node tools/trailer4.mjs`, e con `DCW_LINGUA=en` |

Il catalogo, in ordine: `dati.mjs`, `figurine.mjs`, `figu30.py`, `foto_catalogo.mjs`, `catalogo.py`. Le figurine stanno in un foglio per grafica (`cat-8.webp`, `cat-16.webp`, `cat-32.webp`, `cat-30.webp`); le foto hanno lo stesso nome con la grafica in fondo, e la pagina cambia solo quella.

Regole: un file accanto all'altro, senza sottocartelle; nomi in minuscolo con lettere, numeri, punti e trattini; caratteri dentro alla pagina; niente indirizzi esterni. I testi che la pagina mostra a caso stanno in blocchi `<script type="application/json" id="dati-…">`: la Regia li apre come moduli.

## La Regia

Un modulo (`sito/regia.js`), una pagina (`regia.html`) e gli avvisi (`sito/regia-avvisi.js`). `dante.js` la carica se c'è: se manca o si rompe, il sito va avanti da solo.

- **Gli originali non si toccano.** Quello che si cambia finisce in `dantecomedyworld/regia/sito`, che passa davanti a `gioco`. Un aggiornamento del gioco non cancella niente, e «torna all'originale» toglie solo la copia. Se l'originale è più nuovo della copia, la Regia lo dice.
- **Motore**: `index.html`, i `.js`, il museo, il 3D, il gestore e la Regia si leggono e basta.
- **Cartelle**: `sito`, `bozze`, `storia` (quaranta versioni per le pagine, otto per le immagini), `cestino`, più `config.json`, `conti.json`, `registro.json`, `chiave.json`, `sessioni.json`.
- **Password**: sul server c'è solo l'impronta (scrypt col sale). Si crea aprendo un invito che vale una volta sola: nel file `invito.json` c'è l'impronta dell'invito e la scadenza. Per rifarla da capo si toglie `chiave.json` e si scrive un invito nuovo.
- **Accesso**: biscotto HttpOnly, Secure, SameSite=Strict; intestazione `x-dante`; otto tentativi ogni quarto d'ora.
- **Editor**: la pagina si apre in un riquadro con gli script spenti (`type="text/x-regia"`), così si salva la pagina vera. «Prova» la apre viva, con `?bozza=1`, che funziona solo per chi è entrato.
- **PDF**: cambiare una pagina di un libro aggiunge in fondo al file la pagina nuova (aggiornamento incrementale): le altre restano com'erano.
- **Statistiche**: visite per pagina, apparecchio, lingua, provenienza e ora. Niente biscotti, nessun indirizzo salvato.

Prova completa: `node tests/regia.mjs [cartella per le foto]`, 129 controlli fra chiamate, telefono e computer.
