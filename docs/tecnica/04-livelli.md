# 4. I livelli

## Una mappa è un disegno di lettere
```
..........................
.......====....$.$........
..S..i....t......P...o..G.
##########################
```
Dodici righe, larghezza libera. Ogni carattere è una casella da 16×16. Le mappe stanno in `levels.js` (0–2), `cerchi.js` (3–5 e i Plus), `basso.js` (6–9), `extra.js`, `mondi.js` (le tappe di mezzo), `viaggi.js`, `epoche.js`.

### Terreno e meccanismi
| Segno | Cosa fa |
|---|---|
| `#` | terreno |
| `=` | passerella: si attraversa dal basso |
| `~` | nuvola che svanisce |
| `^` | spine |
| `w` | acqua |
| `X` | blocco crepato: serve una botta forte |
| `D` | cancello, `l` la leva che lo apre |
| `v` | lastra bassa: ci si passa strisciando |
| `?` | ponte che vede solo Virgilio |
| `[` `]` | passerelle rosse e blu, scambiate dalle campane `&` |
| `_` | inchiostro: sparisce dietro ai passi |
| `Δ` `θ` | portone a due e la sua pedana |
| `♪` | passerella che esiste solo finché c'è un suono |
| `⇒` `⇐` | nastri trasportatori |
| `«` `»` `˄` `˅` | correnti |
| `▦` | blocco che esiste in una sola epoca |
| `Z` `z` | piattaforma avanti e indietro, su e giù |
| `h` | arpa a molla |
| `(` `)` | da qui a lì è buio |

### Cose da prendere e punti fermi
| Segno | Cosa |
|---|---|
| `S` `E` | partenza, uscita |
| `G` | graffito: salva |
| `o` `$` `H` `+` `L` `N` | rima, fiorino, cuore ardente, cibo, alloro, penna d'oro |
| `P` `T` `O` | pagina perduta, toppa, obolo |
| `i` `A` | cartello, guida |
| `B` | dove comincia il boss |

Nemici e personaggi hanno una lettera ciascuno, presa da alfabeti diversi (greco, cirillico, georgiano, armeno) perché le latine sono finite. L'elenco vero è `MAKE`; i nomi leggibili sono in `NOMI_NEMICI`.

## La definizione
Oltre alla mappa, un livello è un oggetto con:
`id`, `name`, `hero`, `biome` (quale terreno), `bg` (sfondo), `music`, `signs` (testi dei cartelli, da sinistra a destra), `guide`, `arena` e `boss`, `entra` (la battuta d'inizio), e gli interruttori: `buia`, `muta`, `viaggio`, `pennarello`, `nevica`, `contrario`, `ascensore`, `sale9`…

## Tre tappe per cerchio (`tappe.js`)
Il livello intero viene tagliato in due nel punto più comodo (terreno piatto, niente sopra la testa, nessun buio a metà). In mezzo entra uno scenario nuovo, da `mondi.js`. `tappa(i, n)` restituisce la definizione pronta e la ricorda. I livelli interi restano nelle opzioni.

`infila(mappa, dove, pezzo)` inserisce un pezzo di mappa in un punto adatto: è così che gente, portali e nemici nuovi arrivano nei livelli vecchi senza ridisegnarli.

## Viaggi (`viaggi.js`)
`viaggio: 'nuoto' | 'volo' | 'binari'` cambia come ci si muove. Il resto (nemici, raccolta, uscita) è lo stesso motore. Partono da soli dopo certi cerchi (`DOPO9`) e poi restano fra i Plus.

## Ricette
**Un nemico nuovo**
1. Disegni: `assets/nemici/<nome>0.png`, `1`, … (e le versioni grandi, se ci sono).
2. In un file che estende `MAKE`: `MAKE['Ж'] = s => new Enemy(s, { fr: 'nemici/<nome>', w: 16, h: 20, hp: 2, ai(gm) { walker(this, gm, .5); }, fi() { return this.t >> 3 & 1; } })`.
3. Aggiungere la lettera a `ENEMY_CHARS.s` e il nome a `NOMI_NEMICI`.
4. Metterlo in una mappa.

**Un livello Plus**: una voce nell'elenco `PLUS` con `serve` (quando si sblocca) e `come` (la frase che lo spiega).

**Un boss**: classe che estende `Boss`, voce in `BOSSES`, lettera `B` nella mappa, due consigli in `COME` (`consigli.js`), una prova in `tests/capi.mjs`.

**Prova obbligatoria:** `node tests/percorso.mjs` simula i salti e dice se ogni uscita e ogni oggetto si possono raggiungere.
