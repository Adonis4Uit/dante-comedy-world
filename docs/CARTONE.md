# Rubber hose (quarta grafica, il cartone anni '30)

Nei menu si chiama **RUBBER HOSE**, «Inchiostro: metà è su Dante» (in inglese «Ink: half of it is on Dante»): è il nome vero dello stile, le braccia di gomma dei cartoni animati degli anni Trenta. Nel codice resta `cartone`.

Chiesto da Adonis il 1 gennaio 2027: una modalità in più accanto a 8 bit, 16 bit e 2.5D, nello stile dei cartoni animati fra gli anni '20 e '50. Prove di stile nel ramo `arte`, cartella `cartone30/`.

## Scelte già fatte
- **Personaggi**: quelli della prova 6, inchiostrati e cattivelli. Sempre senza barba, baffi e pizzetto Dante e Virgilio; Beatrice con una coda sola, lentiggini, chitarra elettrica.
- **Mondo**: quello della prova 15. Tutto è vivo e balla a tempo: alberi, lapidi, luna, monete, piattaforme, terreno.
- **Colori**: Alba rosa, versione **H1** (`alba-H1` nel ramo `arte`), scelta da Adonis: rosa e malva, sole corallo, tronchi prugna, erba verde petrolio, contorni d'inchiostro grossi, ombre nere piene, colori piatti.

- **Occhi a spicchio**: la regola numero uno (Adonis, 1 gennaio 2027). Ovale bianco, pupilla nera e alta con una fetta tagliata, come una torta. Ce l'hanno **tutti**: eroi, nemici, comparse, alberi, lapidi, luna, monete, libri, porte, panchine. Mai occhi con l'iride, mai il puntino bianco tondo. Nella pupilla c'è **un nero solo**, col bianco tutto attorno: mai un nero doppio attaccato al bordo. Il foglio di riferimento è `cartone30/occhi2.png` nel ramo `arte`.

## Com'è fatto nel codice (dalla 0.1.30)
- Il motore è quello della 2.5D: `save.grafica = 32` più `save.cart30 = 1`. Nei menu è la grafica 30: `graficaOra()`, `segnaGrafica(v)`, `accendi30(si)`. `cartone()` dice se è accesa.
- `src/cartone.js`: caricamento del pacchetto `museo/cartone.js`, **inchiostratore** (chi non ha il disegno nuovo viene ripassato a china partendo dal 2.5D, con `china30`), ballo a tempo (`battito30`, tabella `BALLO`, secondo fotogramma `nome#2`), terreno (`terra30`), passerelle (`asse30`), pellicola (`pellicola30`), occhi a spicchio messi da soli sugli oggetti (`occhi30`, `apreOcchi30`, chi non li vuole sta in `CIECHI30`), iride e cartelli del cinema muto.
- `src/luna30.js`: i boss del cartone. `DOVE30` dice quale boss sta in quale cerchio; dove non c'è restano quelli di sempre, inchiostrati. Il primo è la **Luna** (piena con la tromba, spicchio bumerang, luna nuova che si porta via la luce).
- `audio.js`, `grammofono30`: la stessa melodia suonata dall'orchestrina, con gli ottavi zoppicanti e il fruscio.
- I disegni stanno in `assets/cartone/` (fogli `.webp` e `cartone.json`), si chiudono con `python3 tools/cartone.py`. Prova: `node tests/cartone.mjs [cartella]`.

## Come si fanno i disegni
1. `python3 tools/arte/cartone/griglia.py CARTELLA`: mette in griglia i disegni 2.5D che mancano.
2. Ogni griglia si ridisegna nello stile giusto. **Mai ritoccare gli occhi sopra al foglio finito**: si vedono (Adonis se ne accorge subito). Il ritocco serve solo da bozza, poi il foglio si rifà da capo.
3. Le tre immagini da dare al disegnatore, in quest'ordine: la **bozza** su fondo crema, il **foglio degli occhi** (`cartone30/occhi2.png` nel ramo `arte`) e, per gli eroi, **la faccia grande giusta** di quel personaggio (`cartone30/bozze/md.jpg` Dante, `mb.jpg` Beatrice, `mv.jpg` Virgilio, `m3.jpg` tutti e tre, `mg.jpg` Gemma). Senza la faccia grande gli occhi tornano neri pieni.
4. Nel testo si dice che cosa è sbagliato («una pupilla tutta nera è un errore, un occhio tagliato dal bordo è un errore») e si descrive ogni disegno, casella per casella. I testi usati stanno in `tools/arte/cartone/testi30.json`.
5. Se l'occhio lontano finisce sul bordo della faccia, è la bozza che ce lo mette: si coprono i due occhi col colore della pelle, si rimettono più dentro con `nuovi.py` e si ridisegna.
6. Nove figure per foglio vengono meglio di sedici: le facce sono più grandi.

Gli attrezzi (in `tools/arte/cartone/`, lavorano nelle cartelle `o/` fogli di partenza, `oc/` bozze, `r/` fogli rifatti, `f/` fogli finali):
| File | Cosa fa |
|---|---|
| `occhi3.py`, `tutti3.sh`, `ecc.sh`, `ecc3.sh` | mettono gli occhi nelle bozze, con le eccezioni foglio per foglio |
| `nuovi.py` | disegna un occhio dove gli si dice (coordinate 0-512 nella casella) |
| `bozza.py` | bozza su fondo crema, pronta da mandare |
| `resti.py` | raccoglie in un foglio solo le caselle da rifare, prese da fogli diversi |
| `facce.py`, `occhioni.py`, `righello.py`, `quattro.py`, `due.py` | per guardare: teste, occhi enormi, ritagli col righello, fogli affiancati |
| `componi.py` | monta i fogli finali, prendendo di ogni casella il disegno migliore (elenco `SOST`) |
| `cart30.py` | taglia e impacca (`Z=5`; titolo, sigla e tagli `Z=6`). **Mai un foglio più alto di 4096 punti**: i telefoni non lo aprono |
| `unisci.py`, `sfondi30.py`, `font30.py` | mettono tutto in `assets/cartone/`, tagliano gli sfondi, fanno le lettere |

**Controllo di ogni foglio, sempre**: due occhi interi e uguali, spicchio in tutti e due, niente occhi fuori dalla faccia; due mani; stessa persona nei due fotogrammi; niente barba a Dante e Virgilio; niente riccioli, bottoni o cerchi che sembrano occhi.
Fogli originali, finali e griglie: ramo `arte`, cartella `cartone30/`.

**Scene con gli eroi** (copertine, mosse speciali): si disegnano dal testo con accanto i tre della locandina e le teste grandi, poi si rifà **tutto il foglio** una seconda volta chiedendo di correggere solo le teste. È il modo che viene meglio. I pannelli si tagliano con `sfondi30.py` (voci `ca1`…`ca3`, `sp1`…`sp3`) e vanno in `assets/cartone/qu_<cartella>__<nome>`.

Ancora col disegno 2.5D inchiostrato: cherubini, sumo, timido, cavernicolo, statua degli amanti (da rifare vestiti), passerelle dei cerchi, abiti e cappelli dell'editor.

## Cabinato, pad, tasti e suoni
Con questa grafica cambiano da soli: `skin30`, `pad30` e `tasti30` valgono 0 finché non se ne sceglie un altro. I suoni sono `BUFFI30` in `audio.js` (si accendono con `mettiBuffi30`, perché `audio.js` serve anche al 3D). Le facce sui tasti sono i ritratti veri (`tools/arte/cartone/facce_tasti.py`).

## Gag (`src/gag30.js`)
Incudine e pianoforte con l'ombra che avvisa, bocche nel terreno, matita e gomma del disegnatore, gancio del teatro, salto a tempo, onda quando si atterra. Si spengono con `nogag30`; nelle prove sono spente. `gagOra30(gm, nome)` ne fa partire una.

## La pellicola e le mosse (0.1.33)
Due file: `src/mosse33.js` (mosse, mondo, suoni, rumorista) e `src/rullo33.js` (i fatti della pellicola, la gente, il cinema).
- **Le voci** sono in `VOCI33`: una per idea, ognuna col suo interruttore nelle opzioni («Altre gag del cartone»). `si33('nome')` dice se è accesa; `save.no33` tiene solo quelle spente, `null` = tutte accese.
- **Un fatto** sta in `FATTI33`: `va(gm)` dice se si può fare qui e torna lo stato, `passo` torna falso quando è finito, e poi quattro disegni facoltativi: `dietro` (sullo sfondo), `sotto` (dietro alle persone), `sopra` (davanti), `film` (sul fotogramma finito, prima della barra). `ferma: 1` = il gioco si ferma mentre dura. Lo stato ha `n` (il nome) e `k` (i passi): **non usare `E.n` per altro**.
- Uno alla volta: `gm.rul33`. Escono da un sacchetto, così prima di rivederne uno passano tutti. Il tempo fra uno e l'altro corre sempre; poi si aspetta il momento buono.
- Le scritte dei fatti che cambiano tutto il fotogramma si fanno con `dici33`: stanno sopra, dritte e leggibili anche a pellicola capovolta.
- Un effetto a tutto schermo si fa coi modi di fusione del canvas (`saturation`, `difference`, `multiply`) o con `passata` dentro a un ritaglio; una copia del fotogramma con `copia33()`. Mai `getImageData`.
- `posa33` (in `cartone.js`) deforma chi guida: fisarmonica, gambe avanti, sospeso. `piega33` piega oggetti e nemici.
- Suoni: `xilo33(k)`, `lento33(k)` (il disco rallenta), `mettiSbaglio33` (il rumorista scambia i suoni). I nomi che finiscono in `33` ci sono solo nel cartone, ma suonano anche fuori.
- Boss che cambia grafica: `bossEpoca33`, con `conEpoca(8|16, …)`, che dentro al cartone funziona già per eroi, nemici e sfondi.
- Disegni: foglio `gag33` (due tavole 3x3 su fondo magenta, che il disegnatore restituisce già trasparenti). Misure e nomi sono in `nomi30.json`, voci `g33a` e `g33b`.
- Prova e foto: `node tests/nuove33.mjs CARTELLA [nomi]`. Per farne partire uno: `DCW.rulloOra33(gm, 'notte')`.

## Cosa c'è dentro
- Boss diversi dalle altre grafiche: inventati da noi, a più fasi, e a ogni fase si trasformano. Cartello prima dello scontro, pagella alla fine.
- Pellicole da scegliere nelle opzioni, con gli stessi disegni: a colori, noir (bianco e nero, pioggia), inchiostro (macchie che diventano nemici, piattaforme disegnate).
- Ragtime originale, cartelli da cinema muto, cerchio nero che si chiude, graffi e polvere di pellicola (si spengono).

## Come si costruisce
1. Pacchetto a parte, come la super grafica, caricato solo quando serve.
2. Chi non ha ancora il disegno nuovo usa quello 2.5D ripassato a inchiostro: si gioca tutto dal primo giorno, senza buchi.
3. Si ridisegna a gruppi: i tre eroi, la selva e il suo boss, poi un cerchio alla volta.

## Gente dell'epoca
Regola: un personaggio di un altro autore si disegna solo se è libero **sia in America sia in Europa** (autore morto da più di settant'anni) **e non è un marchio ancora in uso**. Si parte dal disegno originale dell'epoca, mai dalle versioni moderne. Prima di disegnarne uno si ricontrolla.

| Chi | Di chi | Stato | Nel gioco |
|---|---|---|---|
| Gertie la dinosaura (1914) | Winsor McCay, morto nel 1934 | libera | amica gigante, porta in groppa e fa i capricci |
| Little Nemo (1905) | Winsor McCay, morto nel 1934 | libero | cade dal letto e si sveglia in un girone |
| Fortunello, con la mula Maud (1900) | Frederick Burr Opper, morto nel 1937 | libero | fa un favore e succede un disastro |
| Yellow Kid (1895) | Richard Outcault, morto nel 1928 | libero | i suoi pensieri si leggono sulla camicia |
| La Luna col razzo nell'occhio (1902) | Georges Méliès, morto nel 1938 | libera | la luna che suona, con un occhio di malumore |
| Topolino | | **no**: marchio registrato, libero solo il corto del 1928 e solo in America | |
| Krazy Kat, Buster Brown | | **no** per ora: nome o diritti ancora rivendicati | |

**Gente vera** (solo figure storiche, morte da più di settant'anni): Houdini che non riesce a uscire, Pirandello in cerca di sei personaggi, Petrolini, Rodolfo Valentino, Marconi, Tesla, Scott Joplin al piano, Django Reinhardt alla chitarra con Beatrice, Tazio Nuvolari nel Gran Premio, Trilussa.

**Divi inventati da noi**, che sembrano famosi da sempre:
- **Gedeone Gommalacca**, star del muto caduta in disgrazia: parla solo coi cartelli e firma autografi non richiesti (anni '20).
- **Le Sorelle Valvola**, tre valvole della radio che cantano in coro e si fulminano a turno (anni '40).
- **L'Ispettor Cappotto**, un impermeabile con dentro nessuno: indaga sulla propria scomparsa (anni '40, noir).
- **Donna Permanente**, diva sotto al casco da parrucchiere che non si può spettinare (anni '50).
- **Gino Frullino**, l'elettrodomestico del futuro: sa fare tutto, male (anni '50).
- **Il Commendator Bobina**, proiettore e direttore d'orchestra: se s'inceppa, s'inceppa il livello.

## Il logo vivo (0.1.31)
Le lettere con occhi, guanti e scarpe sono un disegno solo, `titolo/logo` nel foglio pigro `logo31`. `logoLargo` in `src/scenes.js` lo disegna **senza stirarlo** e lo fa ballare; `logo` lo usa anche nella sigla. Nelle aperture è `museo/ap-logo-cartone.webp` (da `assets/aperture/`), sul cabinato `assets/pelle/logo_cartone.webp`. Attorno ha un filo di crema, così braccia e gambe nere si vedono anche sullo scuro. **I piedi non devono mai toccare l'aureola di Beatrice**: se si cambia misura si guarda la sigla, il titolo e le tre copertine (`assets/copertine/cartone_w`, `cartone_t`, `assets/pelle/sk_cartone`).
