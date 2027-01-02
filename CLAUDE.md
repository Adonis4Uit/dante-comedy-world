# Dante Comedy World: contesto del progetto (leggi prima di tutto)

> **Riparti da qui:** leggi anche `PIANO_LAVORO.md` (cosa è fatto, cosa manca, messaggio di ripartenza) e, per i disegni, `docs/ARTE.md`.

Platform comico in pixel, parodia della *Divina Commedia*. Di **AdoniS4U**: idea, storia e regia sono sue. In crediti, libri, sito e app compare **solo «AdoniS4U»**: niente nomi e cognomi, niente nomi di programmi usati per farlo.
Beatrice, chitarrista punk, scappa dal Paradiso perché ci si annoia; Lucifero la rapisce; Dante, che sviene per un nonnulla, scende a riprenderla con Virgilio, guida turistica scontrosa.
Un solo file `index.html` (motore scritto da noi, canvas, nessuna libreria) che gira ovunque: browser, APK Android, Windows, Linux, Mac.

| Cosa | Dove |
|---|---|
| Repo (pubblico) | https://github.com/Adonis4Uit/dante-comedy-world, ramo `main` |
| App pronte | https://github.com/Adonis4Uit/dante-comedy-world/releases/latest |
| Gioco sul sito | https://adonisgagliardi.com/dantecomedyworld/game (presentazione: `dantecomedyworld/presentazione.html`) |
| Piano con le caselle, idee 101–575 | documento privato di Adonis su Claude, «Dante Comedy World: piano e idee»: https://claude.ai/artifact/77f8BS9JntgGLfp4JizBU6 |
| Piano di prima e note private | documento sull'altro account: https://claude.ai/artifact/XB39p4bJMwuCf13bhR1JHA |
| Home page a fumetti, manuale e guida | https://adonisgagliardi.com/dantecomedyworld/ · …/manual · in inglese …/en e …/manual-en · quella di prima …/oldhome1 (fatti da `tools/guida/`, rami `casa` e `libri` per portarli sul sito; gli indirizzi corti sono `CORTI` in `sito/dante.js`, e stanno **sempre sotto `/dantecomedyworld/`**: la radice del dominio non è del gioco) |
| La Regia, dashboard di tutto il sito (0.1.32) | https://adonisgagliardi.com/dantecomedyworld/regia · `docs/tecnica/12-sito-e-regia.md` |
| Gestore degli asset | https://adonisgagliardi.com/dantecomedyworld/officina |
| Versione giocabile dentro Claude | artifact privato di Adonis sull'account nuovo (dalla 0.1.24): https://claude.ai/artifact/8JHnFz6BqHPdbv3457E711 |
| Fogli di riferimento per la super grafica | ramo `arte` di questa repo |
| Documentazione completa | `docs/README.md` (indice): tecnica, installazione, storia (`python3 tools/storia.py` a ogni rilascio), futuro |

## Come lavorare con Adonis
- Scrive in italiano, spesso a voce dal telefono (Android). Vuole **risposte in italiano, brevi e dirette**: cosa è cambiato, cosa provare, cosa manca. Niente gergo.
- Vuole il gioco «da Dio»: molto comico, molto curato, molto pieno. I fumetti e le situazioni assurde sono parte del gioco, non un contorno.
- **Ogni cosa nuova nasce in italiano e in inglese**, insieme. Il 3D va rifatto per intero dopo la 0.1.33: `docs/PIANO-3D.md`. Le sue idee stanno in fondo a `docs/IDEE-101-200.md`.
- **Mai togliere niente.** Il vecchio aspetto resta sempre (opzioni, varianti, museo delle versioni). Le idee scartate vanno in «Da rivedere» nel piano, non si cancellano.
- Le idee si propongono nel piano come elenco da spuntare; si realizzano solo quelle spuntate. Le proposte nuove non devono ripetere quelle vecchie.
- Ogni cosa che si può cambiare ha il suo «torna al predefinito» (`OPZ_BASE` in `src/scenes.js`).
- Meno emoji, più disegni: nei pulsanti e nei menu niente emoji.
- Provare sempre sul telefono (in piedi 360–390 px e sdraiato) e al computer. I tasti non devono mai coprire il gioco o i testi.
- **A fine sessione** (sempre): aggiornare `PIANO_LAVORO.md`, scrivere il resoconto e il messaggio di ripartenza pronto da incollare per un altro account di Claude. Se chi arriva ha un modo migliore di fare qualcosa, può cambiarlo: lo scriva qui.

## Regole fisse
- **Versioni sempre di 0.0.1**, mai salti. **Ogni rilascio esce per tutto insieme**: APK, web (zip), Windows, Linux (AppImage, .deb, .rpm, .tar.gz), Mac.
- **La repo è pubblica: mai chiavi, token, password** in file, prove, commenti o commit. La password da sviluppatore esiste solo come impronta lenta in `src/blocco.js`; le prove la leggono da `DCW_CHIAVE`. La combinazione segreta che apre l'Officina non va scritta nei documenti pubblici. Le cose del server stanno solo nel piano privato.
- `main` si spinge **solo al rilascio**: ogni push che tocca `index.html`, `android/`, `desktop/` o `linux/` fa partire la compilazione. I commit locali sono liberi.
- Personaggi: Dante ha il **naso lungo e la faccia liscia, mai barba, baffi o pizzetto**; anche Virgilio è senza barba, e ha un naso aquilino importante ma più corto di quello di Dante (circa la metà). Beatrice ha le lentiggini. Beatrice è bionda, coda lunghissima, aureola, chitarra **sempre elettrica**. Sono disegni nostri.
- Niente personaggi, marchi, premi o giochi altrui riconoscibili. Celebrità: solo figure storiche. Musica: solo originale. Regioni e popoli: niente stereotipi cattivi.
- Testi del gioco in maiuscolo; il font ha solo i caratteri di `FONT_ORDER` (`src/core.js`): niente virgolette doppie dentro altre virgolette, niente `›` o `·`.
- Mai coprire i messaggi: i testi importanti stanno nella fascia nera o nelle schede che fermano il gioco (`src/messaggi.js`).

## Com'è fatto
- `src/*.js` sono moduli ES **uniti in un file solo** da `tools/build.py` (toglie `import` ed `export`). Quindi: ogni nome a livello alto deve essere **unico in tutto `src/`** (il costruttore avvisa «nome doppio», tranne nelle dichiarazioni con più nomi sulla stessa riga: lì lo dice la sintassi); gli `import` in cima; un solo `export` per riga e a inizio riga. L'ordine dei file è in `tools/build.py` (`order`): un file nuovo va aggiunto lì.
- Schermo logico **320×180**, mattonelle 16×16, 60 passi al secondo fissi, buffer 640×360 (`Z = 2`; in super grafica 1280×720, `Z = 4`, o `Z = 3` se il telefono fatica). `Z` cambia mentre si gioca: non salvarlo in una costante. Disegni a 8 bit in `assets/`, a 16 bit (doppi) in `assets/hd/` con gli stessi nomi. `sedici()` dice quale si usa. `fonte(nome)` dà immagine, posizione e punti per pixel. Per disegnare un pezzo in un'altra epoca: `conEpoca(8|16|32, () => …)` (dentro non si chiama mai `mettiZ`).
- **Super grafica 2.5D** (`save.grafica === 32`, `superG()`): fotogrammi in `assets/super/s*.webp` + `super.json` (nome → foglio, x, y, larghezza, altezza, margine sinistro, margine sopra), chiusi da `python3 tools/super.py` in `museo/super-grafica.js`, caricato da `caricaSuper()` solo quando serve. Chi non ha il disegno usa quello a 16 bit ingrandito. Gli oggetti senza sprite (disegnati a rettangoli dal codice) hanno `cosaS(nome, x, y, w, h)` con i disegni `cosa/*`; i colpi dei boss passano da `COLPI` in `supera.js`. `pulviscolo(true)` trasforma i rettangolini in puntini morbidi. Vestiti e varianti: `vestitoS` in `pacchi.js`.
- **Pacchetti a parte** accanto alla pagina (stessa cartella quando il gioco è installato, `museo/` nella repo): `museo-immagini.js`, `super-grafica.js`, `copertine.js`, `personaggio.js`. Un file nuovo così va aggiunto anche in `MainActivity.java`. I cabinati del computer sono `pc-<id>.webp` (nel web, Windows, Linux e Mac; esclusi dall'APK).
- **Pagina 3D**: `tre.html`, `tre-dati.js` e `tre-eroi.js` (i modelli), stessa cartella quando il gioco è installato. `tre-prima.html` e `tre-prima-dati.js` sono tutto il 3D della 0.1.24.
- `assets/pelle/` = immagini fuori dal foglio, per la cornice: `pan_*` fondali dei pad, `sk_*` copertine, `ic_*` icone dipinte.
- Livelli: mappe di caratteri in `src/levels.js`, `cerchi.js`, `basso.js`, `extra.js`; tre tappe per cerchio in `tappe.js`. Cosa crea ogni carattere: `MAKE`, `ITEM`, `DECO` in `actors.js` e nei file che li estendono. `world.js` appoggia a terra gli oggetti da solo.
- `gm` = la partita in corso (classe `Play`, `scenes.js`), `gm.p` = chi guida, `gm.wd` = il mondo, `gm.boss`, `gm.def` = definizione del livello. `save` = tutto quello che si salva.

| File | Cosa contiene |
|---|---|
| `core.js` | costanti, salvataggio, disegno di base, testo, comandi |
| `scenes.js` | titolo, mappa, partita, opzioni, filmati |
| `actors.js` | eroi, nemici, oggetti |
| `bosses.js`, `capi.js`, `capi2.js`, `nemesi.js` | boss |
| `consigli.js` | quattro difficoltà, consigli a fumetto, come si batte ogni boss, battute di inizio tappa |
| `partite.js` | cinque partite: scegli, copia, ricomincia, cancella |
| `sala.js` | cabinato attorno allo schermo del computer: misure, tasti F, + e -, F9, interruttore, ora vera (`MISURE`, `misuraOra`, `sala9`, tabella `PC9` scritta da `tools/arte/sale.py`) |
| `orbite.js` | aureole e foglie d'alloro che girano attorno (`orbite9`) |
| `eroe.js` | il tuo eroe (0.1.24): `Manichino` monta corpo, testa, capelli, cappello e viso in ogni posa e in ogni grafica; elenchi `TESTE24`, `CAPPELLI24`, `VISI24` e colori |
| `scelte.js` | cambio arma veloce, scelta della grafica all'inizio della partita |
| `prima.js` | scelta della grafica alla prima apertura e dopo un aggiornamento (`save.vers`) |
| `supera.js` | super grafica: caricamento, terreni, luci, ombre, acqua, primo piano, colpi |
| `abilita.js` | super salto, Dante che plana, tesori alti |
| `viaggi.js` | livelli con `viaggio: 'nuoto'\|'volo'\|'binari'` nella definizione: come ci si muove, nemici, mappe, quando partono (`DOPO9`) |
| `epoche.js` | la grafica impazzisce (0.1.19): `gm.ep` è lo stato (epoca di tutta la scena, di un personaggio, lama, filtro, blocchi ⑧ ⑯ ㉜ che esistono in una sola epoca); eventi nelle tappe, porte, livelli `secoli` e `storia`, boss `ladro` |
| `bordi31.js`, `pedane31.js`, `nitido31.js`, `gigante31.js` | terreno con gli spigoli tondi, pedane di ogni grafica, disegni fini per i computer, gigante con le sue armi |
| `cartone.js`, `luna30.js` | la quarta grafica, «Cartone» (0.1.30): inchiostro, ballo a tempo, pellicola, occhi a spicchio; la Luna, primo boss del cartone |
| `mosse33.js`, `rullo33.js` | Rubber hose, 0.1.33: mosse da cartone, suoni, pellicola che si rompe, gente nuova, conto alla rovescia, cartelli muti, voto del critico (`VOCI33`, `FATTI33`) |
| `lente.js` | la scena finita ridisegnata dalla scheda grafica (WebGL2): quattro verdi, matita, colori rubati, linee, quadrettoni. `passata({tipo, forza, a})`; senza WebGL ci sono dei veli |
| `risate.js` | regola del minuto, scontrino, bolletta, reclami, Dante fa il figo, tasti consumati, vibrazione del terreno |
| `trovate.js` | 0.1.23: statua che bara (`Ⴀ`), gabbiano ladro (`Ⴁ`) col nido (`Ⴂ`), metronomo, virgola gigante, meteo, risate registrate, fantasma, colori più chiari, fatti del giornale (`cronaca23`) |
| `mimo.js` | il Gran Mimo: muro, corda, scala e cassa invisibili |
| `giuria.js` | gara di svenimenti (id `sveni`), undicesimo gioco |
| `intermezzi.js` | fra una tappa e l'altra: pubblicità finte (`Spot23`) e sipario (`Sipario23`); si chiama con `intermezzo23(poi, forza)` |
| `nuove27.js`, `nuove29.js` | sorprese: scommessa, barzellette, assemblea, compleanni; scala mobile, ciambella, zia, ombra, scarpe |
| `attori.js` | arrivi da vero attore |
| `untasto.js` | tutto con un tasto solo |
| `tinte.js`, `armadio.js` | colori dell'eroe su ogni grafica; che cosa hanno addosso e come toglierlo |
| `palco.js`, `passaggi.js` | fogli fra le schermate, palchetto di fine livello |
| `cartoline.js` | scelta della cartolina a fine livello |
| `scatto.js`, `scatto_fx.js`, `scatto_gag.js` | scatto, super velocità, frenate, incidenti |
| `filmati.js` | film animati, sottotitoli, Cinema Inferno |
| `icone.js` | scelta dell'icona dell'app |
| `mira.js` | mira, colpo caricato e pose di chi mira (`posaMira`) |
| `barra.js`, `pad.js`, `pelle.js` | barra in alto coi suoi vestiti (`VESTIB`), venti pad (le levette belle in `levaBella`), copertine e luci del cabinato |
| `messaggi.js`, `quadri.js`, `rapida.js` | fascia, schede, fumetti; guida a pagine; borsa |
| `cura.js` | acqua, lava, spruzzi, pesci |
| `scenette.js`, `premi.js`, `voci.js` | intervista, conto di fine livello, battute e trofei |
| `laboratorio.js`, `officina.js`, `blocco.js` | laboratorio, officina segreta, password |
| `nuvola.js` | salvataggi col codice (sito e app) |
| `main.js` | impaginazione, tocchi, pulsanti fuori dal gioco. Le misure in `luce` sono sempre in punti della pagina: sui telefoni con la fascia in alto (`#bordi`) ogni sottrazione doppia sposta le luci (`tests/luci.mjs` controlla) |

## Da ricordare (0.1.33)
- **Le gag Rubber hose** stanno in `src/mosse33.js` e `src/rullo33.js`: come si aggiunge un fatto è in `docs/CARTONE.md`, «La pellicola e le mosse». Una voce nuova va in `VOCI33` e ha da sola il suo interruttore.
- **Un evento che aspetta il momento buono non deve fermare il suo orologio**: il tempo scorre sempre, poi si aspetta. Prima le gag non partivano quasi mai, perché c'era sempre qualcuno che parlava.
- **`gm.fac` e `gm.facT`** sono il fumetto di chi sta parlando: chi scrive una cosa importante li azzera (`dici33`).
- **Disegni per il disegnatore**: una tavola 3x3 su fondo magenta torna già trasparente; si taglia con `cart30.py` (voci in `nomi30.json`), e il foglio grande per i computer si fa dallo stesso originale a dieci punti. Le immagini di partenza si danno al disegnatore dal ramo `arte`, con l'indirizzo `raw.githubusercontent.com`: niente indirizzi firmati da copiare.
- **Versione giocabile**: `tools/giocabile.py` scrive in una cartella sotto `/home/claude` (da `/tmp` l'invio viene rifiutato), non porta i pacchetti `hd-*`, trasforma i PNG in webp senza perdite e mette fuori le immagini grandi (`z1.webp`…). Limite: 256 MB in tutto.
- **Foto inglesi del catalogo e del libretto**: `DCW_LINGUA=en node tools/guida/foto_catalogo.mjs /tmp/fotocat_en`; nelle pagine si chiamano `caten-*` e `lib-en-*`.
- Dopo aver rifatto un film o un trailer controllarlo con `ffprobe`: un file tagliato a metà era finito nel ramo `casa`.

- **Dante senza cappuccio** (`assets/*/senza/`, `senza34` e `spoglio` in `actors.js`): un disegno per ogni posa e per ogni grafica, rimessi dai fogli con `tools/arte/senza34.py` e `volti34.py` (ritratti `senza/volto0…11`). `aCapoNudo` in `core.js` cambia da solo ogni `ritratti/dante…`. Una posa nuova di Dante vuole anche la sua senza cappuccio.
- **Mai ritagliare un disegno 2.5D o del cartone alle misure del disegno a 8 bit**: esce dai bordi e si perde naso, mani e piedi. Si usano `figura34` (tutto il disegno coi margini) e `rimetti34`. Lo controlla `node tests/tagli.mjs`.
- **L'eroe su misura in Rubber hose** ha i suoi pezzi in `assets/eroe30/`, chiusi in `museo/personaggio30.js` da `tools/eroe.py`; si costruiscono con `tools/arte/cartone/eroe30/`.
- **Home**: dopo aver cambiato `sito/home.html` basta `python3 tools/guida/solo_pagine.py CARTELLA` (un secondo); `casa.py` serve solo se cambiano i disegni. I teatrini della biblioteca sono a strati (`assets/fumetto/strati/`); i passaggi fra le sezioni sono in `DIS`, i titoli che recitano nell'elenco `T`, in fondo al file. I testi nuovi vanno in `lingue/casa-en.json`.
- **Il 3D è la prossima cosa grossa**, dopo la 0.1.33: l'elenco completo è in `docs/PIANO-3D.md`.

## Da ricordare (0.1.32 e sito)
- **Il sito ha la sua dashboard**, la Regia. Adonis può aver cambiato pagine e immagini da lì: le sue versioni stanno sul server in `dantecomedyworld/regia/sito` e passano davanti a quelle di `gioco`. **Prima di rifare una pagina guardare se ne esiste una sua** e partire da quella. Mai toccare `regia/` sul server.
- **La password della Regia la sceglie e la scrive solo lui**, aprendo un invito che vale una volta. Mai scriverla, chiederla o metterla in un comando.
- **Pagine del sito**: come si fanno è in `docs/tecnica/12-sito-e-regia.md`. Quelle nuove non passano dallo zip web, così un rilascio non le copre: si mandano coi rami `casa` e `libri`.
- **`sito/dcw-manual.html` è un modello** (`{V}`, `/*LIBRI*/[]`): non va mai sostituito con la pagina finita. Era successo, e online mancavano le pagine dopo la quarantesima.
- **Un file nuovo in `museo/`** deve avere una porta in `MainActivity.java`: lo controlla `node tests/android.mjs`. Il logo mancante nell'APK era un numero nel nome.
- **Svuotare i rami in `/tmp/…w`**: mai cancellare il file `.git`. Si spinge con `git push origin HEAD:casa`. Dal server si scarica con l'impronta del commit nell'indirizzo, non col nome del ramo: il nome resta in memoria per qualche minuto.
- **Prove del sito**: `node tests/regia.mjs`, `node tests/sito.mjs`.

## Da ricordare (0.1.31)
- **Prima di tenere un'immagine generata si ingrandisce tutto**: occhi, nasi, mani (due!), gambe. Adonis vede ogni difetto. Una scena per immagine, e come riferimento si danno sempre i personaggi veri del gioco. Il naso di Virgilio è quello della sigla: medio, aquilino, che scende a uncino (`cartone30/rif31/virgnaso.png` nel ramo `arte`). **Si manda ad Adonis solo quello già controllato**, e grande.
- **Due modelli alla volta**, solo illimitati: GPT per le scene nuove, Nano Banana Pro per i ritocchi piccoli, Seedream 5 Pro come terza strada. Se un ritocco fallisce si riparte dall'ultima immagine buona, mai da quella venuta male.
- **Chi sta di lato guarda verso il gioco** (cabinati, fiancate, pagine).
- **16 bit** (`save.modo16`): '' puliti, 'filtro' quelli di prima, 'cartuccia' pixel grandi e 15 colori. Le luci non si disegnano: `python3 tools/arte/sedici31.py` le ricava dal 2.5D (`assets/luci16/`, piccole e `2x/`), e `accendi31` in `core.js` porta ogni colore in luce o in ombra. **Dopo ogni disegno nuovo a 8 o 16 bit: lanciarlo, poi `build.py`** (dice lui se ne mancano). Ad Adonis l'effetto plastica (`ombreggia`) non piace: non usarlo più.
- **Lettere** (`save.testo31`): '' a due toni, 'netti', 'tondi'. Valgono per 8 e 16 bit.
- **Gigante** (`src/gigante31.js`): `nitidi(1)` fa usare il disegno grande; a 8 e 16 bit è quello di `assets/hd` (`grande31`), nel 2.5D `otto/…`, nella Rubber hose `museo/gi-*.js`. `figura31(nome, cx, cy, w…)` disegna un pezzo che c'è solo nei pacchetti moderni.
- **HD per i computer** (`src/nitido31.js`): `museo/hd-*.js`, un file per foglio, aperti solo con `fine9`. Si rifanno con `tools/arte/hd/super31.py` e `sfondi31.py` (ingrandimento gratuito, Real-ESRGAN leggero in `grande.py`), poi `tools/superhd.py`, `super.py`, `cartone.py`. Le immagini di partenza (`assets/superhd`) non stanno nella repo.
- **Aperture** (`src/apertura.html`): gruppi `otto`, `sedici`, `super`, `cartone` e fumetto; quattro disegni l'una, larga e in piedi; `mie` = solo la mia grafica. Il colore del cielo e il posto del titolo di ogni disegno sono nel CSS.
- **Spigoli** (`src/bordi31.js`), **pedane** (`src/pedane31.js`): i disegni vengono da `tools/arte/cartone/pedane31.py`.

## Da ricordare (0.1.30, ramo `cartone`)
- **Quarta grafica, «Cartone»**: `save.grafica = 32` più `save.cart30 = 1`, nei menu è la grafica 30. Codice in `src/cartone.js` e `src/luna30.js`, disegni in `assets/cartone/` chiusi da `python3 tools/cartone.py` in `museo/cartone.js`. Tutto quello che serve sapere: `docs/CARTONE.md`.
- **Regola numero uno: occhi a spicchio per tutti**, personaggi e cose: bianco attorno, **una** pupilla nera, una fetta pulita, due occhi interi e uguali dentro alla faccia. Mai ritoccare sopra al foglio finito: si rifà da capo, dando accanto la faccia grande giusta (`docs/CARTONE.md`, «Come si fanno i disegni»).
- **Ingrandire ogni faccia prima di tenerla** (`occhioni.py`, `righello.py`): nei fogli piccoli i difetti non si vedono, ad Adonis sì.
- I fogli dal settimo in poi sono **pigri**: finché non sono aperti `fonte()` dà per un attimo il disegno 2.5D. Nelle foto e nelle prove aspettare mezzo secondo e ridisegnare.
- Nessun foglio più alto di **4096 punti**.
- Il carattere del cartone nasce da Luckiest Guy (licenza Apache 2.0, libero anche nei giochi a pagamento): va citato solo nei documenti tecnici.
- Foto: `node tests/cartone.mjs CARTELLA`.

## Da ricordare (0.1.29)
- **Sorprese** (`src/nuove29.js`): scala mobile, ciambella, zia, ombra, scarpe. Lo stato sta in `gm.scala29`, `gm.ciamb29`, `gm.zia29`, `gm.ombra29`, `p.scarpe29`; si disegnano con `sottoSorprese29` (prima delle persone) e `sopraSorprese29` (subito dopo l'eroe). `piano29(gm, x0, x1, n)` trova un tratto piatto dove non c'è nessuno: usarlo per tutto quello che si mette nei livelli senza toccare le mappe. Il maglione è una tela che segue il disegno vero (`tesse29`), agganciata a `sprBody` con `ganci.maglia29`.
- **Arrivi da attore** (`src/attori.js`): un elenco per eroe, ognuno con `dur`, `passo`, `disegna`. Uno nuovo si aggiunge in fondo al suo elenco. Si parte sempre vicino al bordo sinistro: gli ingressi spettacolari arrivano **da destra**, se no non si vedono.
- **Un tasto solo** (`src/untasto.js`, `save.unsolo29`): si chiama subito dopo `stepInput()` e riscrive i comandi di quel passo. Una schermata nuova deve andare avanti con «giù» e confermare con A, altrimenti chi gioca così ci resta chiuso dentro.
- **Prova e foto**: `node tests/nuove29.mjs CARTELLA 8|16|32`; le stesse foto finiscono nei libri (`$FOTO/n29`). Nelle altre prove le sorprese sono spente (`tests/comune.mjs`).
- **Colori dell'eroe** (`src/tinte.js`): in ogni grafica si ricolora il disegno vero, zona per zona (`tingi29`). Il manichino serve solo per teste, cappelli e visi diversi. Mai rimpicciolire il manichino 2.5D per fare gli 8 bit.
- **Fogli dei passaggi e palchetto** (`src/palco.js`): dipinti in `assets/fogli29/`, chiusi da `python3 tools/fogli29.py` in `museo/fogli.js`.
- **Aperture** (`src/apertura.html`, messa nella pagina prima del gioco): disegni `museo/ap-*.webp`, fatti da `python3 tools/aperture.py`. Un'apertura nuova va in `STILI`, in `APERTURE29` (`scenes.js`) e nei disegni, larga e in piedi.
- **Pad** (`src/pad.js`): i posti dei tasti sono in `POSTI29`, calcolati da `tools/arte/posti_pad.mjs`; croce o levetta con `dirOra()`. Un pad nuovo va provato con `node tests/pad29.mjs` (venti pad per sette schermi).
- **Pillole** (`apriRapido` in `main.js`): Borsa, Armi, Zaino, Negozio e Pausa si aprono sopra a qualunque schermata e poi si ritrova la stessa, con la sua musica. Chi non le vuole mette `cinema = true`.
- **Disegni nuovi dal foglio dipinto ai tre stili**: `tools/arte/sandbox/zia29.py` taglia, fa la versione 2.5D (4 punti per punto) e quella a 16 bit coi colori della tavolozza; `tools/arte/nuovi23.py CARTELLA` li mette nel gioco e fa gli 8 bit. È la strada più veloce trovata finora.

## Da ricordare (0.1.28)
- **Cabinato del computer** (`piazza28` in `src/sala.js`): l'illustrazione `pc-<id>.webp` non si stira **mai** (al massimo il 3,5%); è il gioco che si siede nel suo riquadro scuro (`PC9`). Se il disegno è più grande della finestra si taglia ai bordi, dal lato scelto in `SU28` (dove non c'è Beatrice). Prova: `node tests/cabina.mjs`. Foto: `node tools/prove/pc28.mjs CARTELLA copertine misure [misura]`.
- **Home sul telefono**: in piedi tutto è misurato su `--u` (`sito/home.html`), così niente si schiaccia. Le immagini con `width` e `height` scritti vogliono `height:auto`. La fine è un cielo solo: `f-firenze.webp` (larga), `f-firenze-alto.webp` (in piedi), `f-costellazione.webp` sopra.
- **I tre in posa** (`assets/fumetto/posa-*.webp`) sono locandine dipinte, non foto del gioco: nella home, nel manuale e nella presentazione c'è scritto. Sono anche il **traguardo per i modelli 3D**: quelli dentro al gioco ad Adonis non piacciono, e sono la prima cosa da rifare quando il 3D riparte.
- **Un disegno del sito che cambia prende un nome nuovo**: il browser tiene in memoria quello vecchio.
- Nei libri la versione si scrive `{V}` in `lingue/libri-en.json`. `tutte.sh` rifà da sole le prove che non vanno.

## Da ricordare (0.1.27)
- **Lingue**: nel codice si scrive in italiano. `tools/lingue/lingue.mjs` cambia i testi quando si costruisce; le traduzioni stanno in `lingue/en.json` (una riga per testo), quello che non si traduce in `lingue/non-testo.json`. Il costruttore dice «inglese: completo» o quanti ne mancano. Per tradurli: `node tools/lingue/lingue.mjs manca`, si legge `/tmp/lingue/<file>.txt`, si scrive `/tmp/en/<file>.en` con `numero|inglese` (`=` uguale, `-` non è un testo), `node tools/lingue/lingue.mjs prendi /tmp/en/<file>.en`.
- **Menu e gioco hanno la loro lingua** (`save.linguaM`, `save.linguaG`). Testi in minuscolo o con due sensi: `dueM(it, en)` per i menu, `dueG(it, en)` per il gioco (`src/lingua.js`). I pacchetti `.dcw` hanno la loro mappa `en`.
- **Prove**: `bash tools/prove/tutte.sh [cartella] [nomi…]` le lancia tre alla volta e dice solo quelle che non vanno; `DCW_LINGUA=en` (o `it-en`) le fa in inglese. Nelle prove `IN('TESTO')` e `IG('TESTO')` danno il testo nella lingua dei menu e del gioco. Testi troppo lunghi: `node tools/prove/fuori27.mjs`. Giro di foto: `giro27.mjs`.
- **Combinazioni segrete** (`src/serrature.js`): ci sono solo impronte e perdonano il pollice storto. Le prove le leggono da `DCW_MAZZO` e `DCW_PORTA`, fuori dalla repo. Mai in chiaro in prove, guide o documenti.
- **Mai `getImageData` sullo schermo mentre si gioca**: dopo qualche lettura il telefono passa al disegno lento per tutto il gioco, e ci resta. Gli effetti a tutto schermo si fanno in `src/lente.js` (`TIPI9`). Se un effetto pesa, `troppoLento27` in `officina.js` lo spegne. Prova: `node tests/nuove27.mjs`.
- **Risate nuove** (`src/nuove27.js`): scommessa, barzellette, assemblea e sciopero, traduttore, compleanni, pozzanghere, posta, zen. Ognuna ha la sua opzione `no…27`; in `tests/comune.mjs` sono spente, così non disturbano le altre prove.
- **Tasti del pad** (`src/tasti.js`, `pad.js`): i disegni stanno su un foglio sopra al tasto (`#ia`…`#ig`) e si muovono con le animazioni della pagina, che non costano niente al gioco. Quelli dipinti sono `assets/pelle/ic_*.webp`; gli altri sei pacchetti e le sei skin stanno in `assets/tasti/`, chiusi da `python3 tools/tasti.py` in `museo/tasti.js`. Un disegno nuovo va in tutti i pacchetti: fogli di base nel ramo `arte` (`fogli27/`), taglio con `tools/arte/sandbox/pacco27.py`. In `etichette()` il disegno è `i27`, il movimento `m27`. Prova: `node tests/tasti.mjs`. Foto: `node tools/prove/tasti27.mjs CARTELLA`.
- **Arma e oggetto**: `CambioArma` in `scelte.js`, un riquadro solo. Arma apre le armi, Su + Arma (o Arma tenuto premuto) gli oggetti. Nei testi si scrive `{su} + {g}`.
- **Passaggi fra le schermate** (`src/passaggi.js`): battute sul foglio; `save.passi27` = '' / 'calma' / 'veloci' (nelle prove è 'veloci'). Il foglio aspetta **prima** di creare la scena nuova, così niente parte di nascosto.
- **Barra in alto**: di serie segue il cerchio (`CERCHIB27`, `vesteQui27` in `barra.js`); quella viola è «Notte viola».
- **Film**: stanno nel quadrato del gioco, col cartello che li introduce. In inglese: `node tools/film.mjs fuga CARTELLA en`.
- **Libri e home in due lingue**: `bash tools/guida/libri.sh CARTELLA it|en|tutte`, traduzioni in `lingue/libri-en.json` (`tools/guida/libri_en.py` dice cosa manca); `casa.py` scrive anche `home-en.html`.
- **Gestore**: `tests/gestore.mjs` lo apre davvero; `controlla.sh` guarda la sintassi di tutte e due le pagine.

## Da ricordare (0.1.26)
- **Scatto** (`src/scatto.js`, `scatto_fx.js`, `scatto_gag.js`): due colpetti nella stessa direzione, o N, H, O (la F è dello schermo intero), o RB. I piloti delle prove che si aggiustano a colpetti devono mettere `D.save.noscatto = true`. Prova e foto: `node tests/scatto.mjs [cartella]`.
- **Bordi gentili** (`world.js`, `nudge`): salti e passerelle perdonano qualche punto; opzioni `duri26` e `secco26` per i salti di prima. Dopo ogni ritocco alla fisica: `node tests/percorso.mjs` (mezz'ora: a pezzi, con gli indici dei livelli) e `node tests/epoche.mjs`.
- **Film** (`src/filmati.js`, `museo/film-*.mp4`): i video si fanno solo col sì di Adonis, perché costano. **Sopra i film niente fumetti e niente scritte d'effetto**: solo sottotitoli puliti, che si spengono. `tools/film.mjs` li stampa dentro al video. Nelle prove i film sono spenti (`nofilm26`).
- **Icone** (`assets/appicone/`, `tools/icone.py`, `src/icone.js`): si aggiungono in `icone.json`; la prima è quella di serie.
- **Super menu segreto** (`src/chiavi.js`): nel codice c'è solo l'impronta della combinazione. Non scriverla da nessuna parte.
- **3D, movimenti** (`tre/movimenti.js`): ogni posa è un elenco di numeri, le gambe si piegano da sole per appoggiare il piede. Foto in striscia: `node tools/prove/mosse26.mjs CARTELLA chi mossa` (con `DI=2.4 MIRA=1.38 FOV=.27` è un primo piano).
- **3D, eroi a pezzi** (`tools/arte/modelli/modello26.py` + `eroi26.py`): corpo, testa e coda scolpiti a parte e cuciti con una pelle sola. Passo passo in `docs/tecnica/07-3d-advance.md`. Gli eroi della 0.1.25 stanno in `tre/avanti/prima/` e si scelgono dalle opzioni.
- **Libri**: `bash tools/guida/libri.sh CARTELLA` (foto in `$FOTO`, `VELOCE=1` per non rifare le immagini: **mai dopo aver cambiato dei disegni**, restano quelli vecchi; `MAPPE=1` se sono cambiati i livelli; «troppo piene» vuol dire che una pagina esce dal bordo e va accorciata). Il manuale ha un numero di pagine multiplo di quattro. **A ogni versione si aggiungono le novità** a manuale e guida.
- **Home**: `FOTO=/tmp/foto python3 tools/guida/casa.py CARTELLA`. Quella di prima è `sito/home-prima.html`.
- **Il sito serve solo file nella stessa cartella**, senza sottocartelle, e i caratteri devono stare dentro la pagina: tutti i file della home cominciano con `home-`.

## Da ricordare (0.1.25)
- **Coda di Beatrice** (`src/coda.js`): si muove quella del disegno, riga per riga. La radice sta ferma, il bordo di fuori ondeggia, il biondo in mezzo si allunga (`COLO25`): mai staccare le righe, si vedono i buchi. Se cambiano i disegni di Beatrice: `python3 tools/arte/coda_bea.py`, poi le due tabelle in `coda.js`. Foto: `node tools/prove/coda25.mjs 8,16,32`. Prova: `node tests/coda.mjs`.
- **Illustrazioni nuove: ingrandire ogni faccia e contare le mani.** Naso lungo per tutti e due, niente barba, due braccia. Si corregge solo il pezzo sbagliato e il resto resta identico: `virgilio25*.py`, `correggi25.py` (`docs/ARTE.md`). Originali nel ramo `arte`.
- Il piano con le caselle è il documento «Dante Comedy World: piano e idee» (indirizzo in `PIANO_LAVORO.md`).

## Da ricordare (0.1.24)
- **Il tuo eroe è un manichino a pezzi**, disegnato una volta sola a 4 punti per punto; 16 e 8 bit nascono da lì. I pezzi stanno in `assets/eroe/`, chiusi da `python3 tools/eroe.py` in `museo/personaggio.js`. Come si disegnano e si rifanno: `docs/ARTE.md`, «Il personaggio su misura».
- Un pezzo nuovo si aggiunge **in fondo** agli elenchi: i salvataggi ricordano il numero dei colori e il nome delle teste.
- Vestire l'eroe non rifà il foglio dei disegni: `vestiTutti()` cambia solo le sue immagini (`mettiEroe`, `dimentica` in `core.js`). Mai chiamare `rifai()` per un cambio d'abito: era quello il blocco di uno o due secondi.
- `node tests/eroe.mjs` prova tutte le teste con tutti i cappelli e controlla che gli occhi restino scoperti. Foto: `node tools/prove/eroe24.mjs`, `sarto24.mjs`, `gioco24.mjs`.
- **I fogli 2.5D restano aperti** (`tieni24` in `supera.js`, `ImageBitmap`): non rimetterli come immagini normali, il browser le richiude e le riapre in mezzo al gioco.
- La striscia 2.5D di «Con che grafica giochi?» si rifà con `node tools/ante.mjs` quando cambiano i disegni degli eroi.
- La pausa ha due colonne (`vociPausa`, `casellaP`): nelle prove si cerca la voce per nome, non contando i tasti.
- Chi disegna qualcosa in alto durante il gioco guardi prima `gm.nuv` e `gm.stri` (qualcuno sta parlando).

## Da ricordare (0.1.23)
- **Musica**: le note sono programmate un quarto di secondo prima (`ANTICIPO23` in `audio.js`). Chi ferma o cambia brano passa da `play()` o `silence()`, che svuotano la coda. Ogni schermata di passaggio deve avere la sua musica (`capitolo`, `sipario`, `attesa`, o quella del livello con `orchestra('preludio')`). Prova: `node tests/musica.mjs`.
- **Immagini grandi** (copertine, sfondi): `scalda([nomi])` le apre prima del cambio di scena, così non c'è lo scatto.
- **Fogli pigri della super grafica** (dal 12 in su): prima di leggerne i punti (tinte, ricolori) controllare `prontaS(nome)`, altrimenti il disegno non c'è ancora e il gioco si ferma.
- **Scene a tutto schermo fuori dal livello** (pubblicità, sipario, gara): `app.ui = 'menu'`, così sul telefono i tasti stanno ai lati e non coprono.
- **Uscita dai minigiochi**: una scena che si gioca fuori dai livelli ha `esci23()`; il telefono trasforma da solo la fila in basso nel tasto rosso «Esci» (`daCuiEsci` in `main.js`). Prova: `node tests/uscite.mjs`.
- Prima di dare un nome a un disegno, a un trofeo o a un'opzione nuovi, cercare se esiste già: due trofei con lo stesso `id` si accendono insieme.
- Prove: `apri(misure, extra, prima)` in `tests/comune.mjs`, dove `prima` è codice che gira prima del gioco. Foto: `node tools/prove/nuovi23.mjs`, `tel23.mjs`, `tre23.mjs`.
- 3D: gli effetti a schermo intero in `resa.js` non devono mai dare per scontato uno schermo largo.

## Da ricordare (0.1.22)
- **Mai «as» negli import**: i file si uniscono e gli alias spariscono (il costruttore ora si ferma e lo dice). Due funzioni con lo stesso nome in due file si sovrascrivono in silenzio: usare nomi con un suffisso.
- `fine9`: sui monitor grandi la super grafica si disegna a 6 o 8 punti (`mettiFine` in `core.js`, deciso in `fit()`); se il computer fatica torna a 4 da sola. `nitidi(1)` fa usare gli eroi a 8 punti anche a `Z` normale (gigante).
- Un arredo nuovo che deve stare per terra va in `piede9()` di `world.js`; `node tests/appoggi.mjs` controlla tutte le tappe.
- Scene a schermo pieno (`gm.scenaSp`, `gm.finale`, `gm.taglio`): i trofei aspettano e i comandi del telefono si fanno trasparenti (`html.cine9`).
- Chi apre una schermata da leggere partendo dal gioco: `lettura()` in `main.js` decide i comandi piccoli ai lati.

## Il gioco in 3D (`tre/`, dalla 0.1.21)
È una pagina a parte, `museo/tre.html` + `museo/tre-dati.js`, costruita da `python3 tools/tre.py` (con un argomento scrive in un'altra cartella). Stesse regole dei moduli: file uniti in uno, nomi a livello alto unici, ordine in `ORDINE`. Documento completo: `docs/tecnica/06-motore-3d.md`.
| File | Cosa contiene |
|---|---|
| `base.js` | matematica, matrici, numeri a caso ripetibili (`semina`, `caso`) |
| `scultore.js`, `forme.js` | forme da formule (`scolpisci`), zolle, casse, tubi, scritte |
| `resa.js` | WebGL 2: ombre, luci, nebbia, cielo, acqua, particelle, bagliori, occhialini, effetto pixel |
| `avanti.js`, `movimenti.js` | personaggi modellati, facce, pose e passi |
| `figure.js`, `abitanti.js`, `mostri.js`, `arredi.js` | eroi, comparse e capi, nemici, piante e oggetti |
| `mondo.js` | cose solide e costruttore dei livelli (`Livello`), piattaforme (`Mobile`) |
| `eroi.js` | fisica, colpi, compagno, camera |
| `gioco.js` | partita, cose da prendere, `LIVELLI`, salvataggio `dcw3` (`memo`) |
| `ui.js`, `stile.css`, `pagina.html` | tutto quello che si legge e si tocca (è HTML, non disegno) |
| `selva.js`, `acheronte.js`, `vento.js`, `scalata.js`, `corsa.js`, `piazza.js`, `casa.js`, `titolo.js` | i livelli |
| `foto.js`, `main.js` | fotografo; caricamento, menu, giro del tempo |
**Personaggi modellati** (dalla 0.1.25 è il 3D normale; `--avanti` non esiste più): `tre/avanti.js` + modelli in `tre/avanti/`. Tutto in `docs/tecnica/07-3d-advance.md`. Eroi `AV9.eroe…`, nemici e capi `AV9.bestia(k, T0, {Osso: [rx, ry, rz, scala]}, o)`: se il modello manca torna `null` e si disegna quello scolpito. **I modelli nuovi non costano crediti**: immagini in illimitato e ricostruzione nella sandbox di Higgsfield (`tools/arte/modelli/`, passo passo nel documento). Le figure intere con ali o tre teste escono coi buchi: farle a pezzi.
Prove: `node tests/tre.mjs [nome]` (un pilota fa davvero i salti), `node tests/telefono3d.mjs museo/tre.html` (telefoni deboli). Costruire in prova: `bash tools/prove/tre_ok.sh /tmp/t25`. Foto: `node tools/foto3d.mjs /tmp/foto`. Con `#prova` c'è l'oggetto `T3`.

## Costruire e provare
- `bash tools/prove/controlla.sh`: costruisce e controlla la sintassi. Dopo ogni modifica.
- `node tests/<nome>.mjs`: prove automatiche (elenco nel README). Prima di un rilascio passano tutte. Alcune durano due o tre minuti: lanciarne due o tre insieme.
- `tools/prove/`: script per fotografare il gioco (`LEGGIMI.md` dentro). **Guardare sempre le foto**, non fidarsi del codice.
- Con `#prova` nell'indirizzo c'è l'oggetto `DCW` con tutto quello che serve alle prove.

## Rilascio
1. `VERSIONE` in `src/core.js`, `desktop/package.json` (il catalogo prende il numero da solo: `tools/guida/catalogo.py`); sezione `## x` in `CHANGELOG.md`; README.
2. Museo: la versione che si lascia va in `SALE` di `tools/museo.py` (col suo commit), in `SALE` di `src/laboratorio.js` (più uno sfondo e due personaggi), in `PAGINE` di `desktop/main.js` e nell'elenco di `tests/laboratorio.mjs`; poi `python3 tools/museo.py`.
3. `python3 tools/super.py && python3 tools/copertine.py` se sono cambiati i disegni; `python3 tools/build.py`; `python3 tools/tre.py` **sempre** (usa `audio.js` e il numero di versione); tutte le prove; foto e pagine del sito: `node tools/foto.mjs /tmp/foto && node tools/foto3d.mjs /tmp/foto && python3 tools/pagine.py /tmp/foto`; libri e home (`tools/guida/libri.sh`, `tools/guida/casa.py`); trailer se serve: `node tools/trailer.mjs /tmp/trailer`.
4. Commit e `git push origin HEAD:main`. GitHub Actions compila e pubblica la Release (una decina di minuti): è completa con 11 file (APK, web, Windows, Linux, Mac), compresa `prova-linux.png`. Controllo: `gh api repos/Adonis4Uit/dante-comedy-world/releases/tags/v<x> --jq '.assets[].name'`.
5. Sito: si scarica lo zip web della Release nella cartella del gioco, dopo aver fatto una copia di quella di prima. Istruzioni e percorsi nel piano privato. **Non toccare nient'altro sul server.**
6. Versione giocabile dentro Claude: `python3 tools/giocabile.py CARTELLA` prepara tutti i file insieme, senza `museo/` nel nome e nessuno oltre 32 MB (le immagini del museo si dividono in due). Si mandano solo quelli cambiati (si confrontano le impronte con l'elenco dell'artifact), massimo 64 MB per invio, `index.html` per ultimo.
7. Piano privato, `PIANO_LAVORO.md`, resoconto e messaggio di ripartenza.
