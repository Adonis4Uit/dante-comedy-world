# 7. I modelli e i materiali del 3D

Nato come «3D Advance», un 3D più realistico in prova. **Dalla 0.1.25 è il 3D normale**: tutti i livelli usano personaggi modellati, materiali veri e luce da cinema. Le figure scolpite di prima restano nelle opzioni (EROI: PLASTILINA) e il gioco di prima resta intero in `tre-prima.html`.

## Cosa c'è di nuovo rispetto alle figure scolpite
| | Scolpite (`figure.js`, `mostri.js`) | Modellate (`avanti.js`) |
|---|---|---|
| Forma | formule | rete di triangoli partita da un'illustrazione |
| Movimento | pezzi rigidi | scheletro, pelle e stoffa che si piegano |
| Materiali | colore, lucido, metallo | colore, rilievo, ruvidità e metallo per ogni punto |
| Luce | diretta, cielo, terreno | in più: riflessi del cielo dipinto, pelle che lascia passare la luce, peluria dei tessuti |
| Aria | nebbia | raggi fra gli alberi, ombra morbida negli angoli, fuoco da macchina da presa |

Se un modello non c'è (o si sceglie PLASTILINA) il gioco disegna da solo la figura scolpita.

## Due strade per fare un modello
### A. A pagamento, per gli eroi (14 crediti a personaggio: si chiede sempre prima)
1. **Illustrazione** di fronte, braccia a 45 gradi, mani vuote, sfondo grigio (generazione illimitata).
2. **Modello** dall'immagine: colore, rilievo e ruvidità compresi (9 crediti).
3. Si gira verso davanti e si mette lo **scheletro** (5 crediti).
4. Si impacchetta e **`tools/avanti.py` aggiusta i pesi** (veste, drappo, coda di Beatrice).

### B. Gratis, per nemici, comparse e alberi (dalla 0.1.25)
Tutto in `tools/arte/modelli/`, da lanciare in un computer Linux qualunque (4 processori, 16 GB): **niente scheda grafica, niente crediti**.
1. **Un'immagine sola con quattro viste** dello stesso personaggio in griglia 2×2 (davanti, dietro, sinistra, destra), sfondo grigio uguale, luce piatta (generazione illimitata).
2. **La forma**: `sg.py` usa TripoSG, un generatore aperto (licenza MIT). Da un'immagine tira fuori un solido completo. Circa 12 secondi a passo, 13–18 passi. `coda.sh` legge `coda.txt` (`nome|immagine|passi|gettoni|seme`), salva a metà e riprende da dove era.
3. **Si guarda**: `mostra.py forma.ply foto.jpg` fa quattro foto della forma.
4. **La scheda** (`lupa.json`, `diavolo.json`… sono gli esempi): altezza, quanti triangoli, quale riquadro dell'immagine è quale vista, e l'elenco delle ossa `[nome, padre, [inizio], [fine], raggio]`. Un riquadro con `*` è specchiato.
5. **`modello25.py scheda.json`**: riduce i triangoli, stende la superficie, **proietta sopra le quattro viste** (ogni punto prende il colore dalla vista che lo guarda meglio), calcola rilievo e ombre negli angoli dalla forma fine, lega i punti alle ossa e scrive `NOME.binz` più tre immagini.
6. I quattro file vanno in `tre/avanti/`, `python3 tools/tre.py` li chiude in `tre-eroi.js`.

Per usarlo nel gioco:
```js
const G = AV9.bestia('lupa', T, { Testa: [-.2, .1, 0], Mandibola: [.4, 0, 0] }, o); // [avanti, giro, fianco, grandezza]
if (G) return;              // disegnato: G ha la posizione di ogni osso, per attaccarci una forca
/* altrimenti la figura scolpita */
```
Foto di controllo: `node tools/prove/bestie25.mjs CARTELLA lupa`.

### C. Gratis, per gli eroi: a pezzi (dalla 0.1.26)
Una figura intera in un'immagine sola ha la faccia grande come un francobollo. Così ogni pezzo si scolpisce da un'immagine sua e poi si cuce. Attrezzi: `modello26.py` (il montatore) ed `eroi26.py` (le schede dei tre, con tutte le misure).
1. **Fogli di quattro viste** (davanti, dietro, sinistra, destra): uno per il corpo intero a braccia aperte, uno per la testa, uno per la coda. In più, se davanti c'è qualcosa di lungo (il naso), **una vista di tre quarti della testa**: la forma nasce da quella, perché da davanti un naso lungo non si vede.
2. **`sg.py`** sulle singole immagini. Se la forma esce girata, `simmetria` dice di quanti gradi (voce `gira`).
3. **La scheda**: per ogni pezzo altezza, spostamento, `tieni` (cosa resta: si taglia al collo), triangoli, ossa vicine. Le misure si leggono dal disegno con una griglia sopra; `misura26.py nome` le rilegge dal modello finito.
4. **`modello26.py scheda.json`**: cerca i bordi del disegno e quelli della forma e **li fa combaciare** prima di dipingere (`aggancia`), sceglie per ogni punto la vista che lo guarda meglio, evita gli orli dove un pezzo copre l'altro, riempie i buchi col colore giusto per come è girata la superficie, cuoce rilievo e ombre, unisce tutto in una pelle sola. Con `VEDI=cartella` salva le foto dei bordi combacianti.
5. Attrezzi per i casi difficili: `gonna` (stoffe sottili e tulle escono sfrangiati: si rifanno a pieghe, e seguono le cosce), `gambe` (dentro una veste lunga), `collo`, `cupola`, `naso` (più corto o più lungo), `capelli`, `tempie`, `guance`, `lentiggini`, `salta` (una vista non colora una zona), `ritocchi` (un colore arrivato per sbaglio), `fisse` e `lontano` (pezzi legati a un osso solo).
6. **Si guarda**: `guarda26.py nome foto.jpg` fotografa il modello finito senza scheda grafica, `OSSA=1` mostra lo scheletro. Poi nel gioco: `node tools/prove/mosse26.mjs`.
7. Le ossa `LeftDita` e `RightDita` chiudono le mani e dicono al gioco che il modello è nuovo: le misure della faccia stanno in `FACCE9[chi + '26']`.

Gli eroi della 0.1.25 stanno in `tre/avanti/prima/`, chiusi in `museo/tre-eroi-prima.js`: si aprono solo se qualcuno li sceglie nelle opzioni («Eroi»).

## Il pacchetto `.binz`
Zlib di: 4 byte di lunghezza, intestazione JSON (`nv`, `ni`, `lo`, `hi`, `ossa` con nome, padre e giuntura), vertici, indici.
| Byte | Contenuto |
|---|---|
| 0–7 | posizione, tre numeri da 0 a 65535 fra `lo` e `hi` |
| 8–11 | normale |
| 12–15 | tangente |
| 16–19 | posizione sulle immagini |
| 20–23 | quattro ossa |
| 24–27 | quanto pesa ognuna |

## Le pose
Dalla 0.1.26 comandano le pose di `tre/movimenti.js`: `voglia26` scrive la posa che serve (bacino, schiena, testa, braccia, piedi, mani che tengono qualcosa), `scioglie26` la raggiunge come una molla, `gamba26` decide dove sta il piede in ogni momento del passo e `piega26` piega la gamba di conseguenza. La chitarra si tiene con due mani: la destra sulle corde, la sinistra che scorre sul manico. Le pose descritte qui sotto sono quelle di prima, ancora nelle opzioni («Movimenti»).

Ogni osso gira attorno alla sua giuntura **negli assi del corpo** (fianco, alto, avanti) e trascina i figli. Il passo ha ginocchia che si piegano mentre la gamba torna avanti e piedi che rullano.

**Le mosse (0.1.25)**: una combinazione di tre colpi per eroe (`mossa` in `eroi.js`), con affondo, giro del busto e peso; il gioco si ferma per tre centesimi quando il colpo arriva (`G.ferma9`) e rallenta nei poteri (`G.rallenta`). Gli effetti stanno in `effetti.js`.

**La coda di cavallo** è una catena di otto nodi con molla, attrito e lunghezza fissa. Un anello non può piegarsi più di 0,36 radianti rispetto a quello prima; se lei si gira o si sposta di colpo la coda va con lei.

## L'aria (`FS_ARIA`)
A mezza definizione: da ogni punto dello schermo si cammina verso l'occhio in 18 passi e si chiede alla mappa delle ombre «qui arriva la luna?». La somma sono i raggi. Nello stesso giro si calcola l'ombra negli angoli. Poi si stende senza passare sopra ai bordi.

## Le facce
Tutto nello shader della pelle, senza ossa in più: la posizione di partenza del punto (`vB`) dice se è un occhio, la bocca o un sopracciglio.
- **Palpebre**: due ellissi sugli occhi (`FACCE9[chi].oc`), riempite dall'alto col colore della pelle e un filo scuro di ciglia. Quando si chiudono del tutto si copre anche sotto.
- **Sguardo** (`uGu`): le pupille scivolano dentro l'occhio verso nemici, cose e compagno.
- **Bocca**: un'ellisse che si apre sotto la linea delle labbra, con denti e lingua; intanto i punti del mento scendono.
- **Sopracciglia**: i punti della fascia salgono o scendono.
- `viso9(chi, stato)` decide la faccia: battito da solo, parla quando il fumetto è il suo, grida quando salta, `umore` come nel fotografo (`paura`, `ira`, `furbo`, `triste`).
- Per un personaggio nuovo: aggiungere le sue misure in `FACCE9`.

## Sui telefoni: i numeri corti
Nelle pagine WebGL2 una `sampler2D` senza precisione dichiarata vale 16 bit sui telefoni e 32 sui computer: `1.0001 - profondità` diventava zero, e uno diviso zero sporcava tutto il cielo.
- `TESTA` in `tre/resa.js` chiede `precision highp sampler2D`; i conti sulla profondità hanno sempre un minimo; ogni passata scarta i numeri impossibili.
- **Rete di sicurezza**: `AV9.aria` rilegge una colonna del risultato al 3°, 40° e 400° disegno; se trova numeri impossibili mette `AV9.guasto` e spegne luce e fuoco.
- **Prova obbligatoria a ogni modifica degli shader**: `node tests/telefono3d.mjs PAGINA.html` (anche con `DURA=1` e `GUASTO=1`). Il computer di prova da solo non se ne accorge.

## File
| | |
|---|---|
| `tre/avanti.js` | modelli, ossa, pose, facce, aria; agganciato a `resa.js` tramite `AV9` |
| `tre/avanti/*.binz`, `*_col/_nor/_orm.webp` | i modelli |
| `museo/tre-eroi.js` | tutti i modelli chiusi in un file, scritto da `tools/tre.py` |
| `tools/avanti.py` | aggiusta i pesi degli eroi |
| `tools/arte/modelli/` | la strada gratis |
| `tre/vetrina.js` | «GLI EROI»: guardarli da vicino |

Senza `tre-eroi.js` il gioco parte lo stesso, con le figure scolpite.
