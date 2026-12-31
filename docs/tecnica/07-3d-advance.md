# 7. 3D Advance

Il 3D più realistico: stesso motore, stessi livelli, pacchetto a parte. Il 3D di prima resta com'è e continua a crescere.

## Cosa cambia
| | 3D | 3D Advance |
|---|---|---|
| Personaggi | scolpiti da formule | modelli da 40.000 triangoli, partiti da un'illustrazione |
| Movimento | pezzi rigidi | scheletro di 28 ossa, pelle e stoffa che si piegano |
| Materiali | colore, lucido, metallo | colore, rilievo, ruvidità e metallo per ogni punto |
| Luce | diretta, cielo, terreno | in più: riflessi del cielo dipinto, pelle che lascia passare la luce, peluria dei tessuti |
| Aria | nebbia | raggi fra gli alberi, ombra morbida negli angoli, fuoco da macchina da presa |
| Peso | 2 MB | 2 MB più circa 1,4 MB a personaggio |

## Dal disegno al personaggio
1. **Illustrazione** di fronte, braccia a 45 gradi, mani vuote, sfondo grigio (generazione illimitata). Faccia ingrandita e controllata.
2. **Modello** dall'immagine: colore, rilievo e ruvidità compresi (9 crediti).
3. **Si gira** verso davanti e si mette lo **scheletro** (5 crediti).
4. **Si impacchetta**: vertici da 28 byte, indici a 16 bit, tutto compresso.
5. **`tools/avanti.py` aggiusta i pesi**, cioè quale osso muove quale punto:
   - la veste segue tutte e due le gambe con calma, invece di strapparsi;
   - il drappo di Virgilio sta sul corpo, non sul braccio;
   - la coda di Beatrice riceve otto ossa sue. Si riconosce dal colore e dalla posizione.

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
Ogni osso gira attorno alla sua giuntura **negli assi del corpo** (fianco, alto, avanti) e trascina i figli. Così valgono le stesse pose delle figure scolpite: camminata, corsa, salto, planata, arrampicata, saluto, panico, chitarra. Il passo ha ginocchia che si piegano mentre la gamba torna avanti e piedi che rullano.

**La coda di cavallo** è una catena di otto nodi con molla, attrito e lunghezza fissa. In alto segue la testa, in basso pende. Non entra nella schiena.

## L'aria (`FS_ARIA`)
A mezza definizione: da ogni punto dello schermo si cammina verso l'occhio in 18 passi e si chiede alla mappa delle ombre «qui arriva la luna?». La somma sono i raggi. Nello stesso giro si calcola l'ombra negli angoli. Poi si stende senza passare sopra ai bordi.

## File
| | |
|---|---|
| `tre/avanti.js` | tutto il codice di questa versione, agganciato a `resa.js` tramite `AV9` |
| `tre/avanti/*.binz`, `*_col/_nor/_orm.webp` | i personaggi |
| `tools/avanti.py` | aggiusta i pesi |
| `python3 tools/tre.py CARTELLA --avanti` | costruisce `avanti.html` e `avanti-dati.js` |

Senza `avanti.js` gli agganci non fanno niente: il 3D normale non cambia di un pixel.

## Le facce (31/12)
Tutto nello shader della pelle, senza ossa in più: la posizione di partenza del punto (`vB`) dice se è un occhio, la bocca o un sopracciglio.
- **Palpebre**: due ellissi sugli occhi (`FACCE9[chi].oc`), riempite dall'alto col colore della pelle e un filo scuro di ciglia. L'occhio sotto è già bombato, quindi sembrano vere.
- **Bocca**: un'ellisse che si apre sotto la linea delle labbra, con denti e lingua; intanto i punti del mento scendono.
- **Sopracciglia**: i punti della fascia salgono o scendono.
- `viso9(chi, stato)` decide la faccia: battito da solo, parla quando il fumetto è il suo (`Schermo.dia.w`), grida quando salta, `umore` come nel fotografo (`paura`, `ira`, `furbo`, `triste`), `parla9` per farlo parlare comunque. `stato.viso = [palpebre, bocca, sopracciglia, 0]` comanda a mano.
- Per un personaggio nuovo: aggiungere le sue misure in `FACCE9` (occhi, bocca, sopracciglia, da che z comincia la faccia, colore delle palpebre).

## Sui telefoni: i numeri corti (31/12)
Sul telefono di Adonis il cielo era nero con aloni bianchi. Nelle pagine WebGL2 una `sampler2D` senza precisione dichiarata vale 16 bit sui telefoni e 32 sui computer: `1.0001 - profondità` diventava zero, e uno diviso zero sporcava tutto il cielo (il bagliore poi allargava il bianco).
- `TESTA` in `tre/resa.js` chiede `precision highp sampler2D`; i conti sulla profondità hanno sempre un minimo; ogni passata scarta i numeri impossibili.
- **Rete di sicurezza**: `AV9.aria` rilegge una colonna del risultato al 3°, 40° e 400° disegno; se trova numeri impossibili mette `AV9.guasto` e spegne luce e fuoco. Il gioco si vede come il 3D normale.
- Opzione «LUCE DA CINEMA» sì o no.
- Nitidezza: sui telefoni veloci sale da sola fino a 1,6 volte e torna indietro se scende sotto i 54 disegni al secondo.
- **Prova obbligatoria a ogni modifica degli shader**: `node tests/telefono3d.mjs PAGINA.html` (anche con `DURA=1` e `GUASTO=1`). Il computer di prova da solo non se ne accorge.

## La vetrina (`tre/vetrina.js`, solo in questa versione)
Dal titolo, «GLI EROI DA VICINO»: chi, cosa fa, che faccia, da dove si guarda; si gira col dito e gira da sola.

## La coda di Beatrice
Un anello della catena non può piegarsi più di 0,36 radianti rispetto a quello prima, e se lei si gira o si sposta di colpo la coda va con lei. Attenzione in `tools/avanti.py`: `veste()` riceve `no=coda`, altrimenti la gonna si prende un pezzo di capelli (era il difetto delle prime prove).

## Cosa manca
- Nemici, boss e comparse modellati (ogni personaggio costa 14 crediti: si chiede prima).
- Mani che stringono davvero il manico della chitarra.
- Terreni, alberi e oggetti con rilievo vero.
- Misura su computer veri e una versione più leggera per i telefoni.
