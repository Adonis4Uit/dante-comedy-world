# Dante Comedy World

Platform comico in tre grafiche: 8 bit, 16 bit e super 2.5D (si sceglie alla prima apertura e si cambia quando si vuole). Beatrice, chitarrista punk, evade dal Paradiso perché ci si annoia, si intrufola nell'Inferno e viene catturata da Lucifero. Tocca a Dante, che sviene per un nonnulla, scendere a riprenderla con un Virgilio che ha fatto questo tour troppe volte.

![Dante Comedy World](docs/copertina.png)

© 2026-2027 AdoniS4U · tutti i diritti riservati ([COPYRIGHT.md](COPYRIGHT.md))

## Come si gioca

Nelle [Release](https://github.com/Adonis4Uit/dante-comedy-world/releases) ci sono le app: **APK** per Android, **Windows**, **Linux** e **Mac**. Quale scegliere e come installarla: [docs/INSTALLARE.md](docs/INSTALLARE.md). Tutta la documentazione, tecnica e no: [docs/README.md](docs/README.md).
Senza installare niente si gioca dal browser: **https://adonisgagliardi.com/dantecomedyworld/game** ([come funziona](sito/LEGGIMI.md)).
Home page del gioco, tutta a fumetti: **https://adonisgagliardi.com/dantecomedyworld/** (in inglese: **https://adonisgagliardi.com/dantecomedyworld/en**)
Manuale e guida strategica, da sfogliare o in PDF: **https://adonisgagliardi.com/dantecomedyworld/manual** (in inglese: **https://adonisgagliardi.com/dantecomedyworld/manual-en**)
Presentazione, trailer e libretto: **https://adonisgagliardi.com/dantecomedyworld/presentazione.html**
`index.html` è un file unico e si apre anche da solo, senza rete.

## Comandi

| Azione | Telefono | Tastiera | Gamepad |
| --- | --- | --- | --- |
| Muoversi, guardare in alto, abbassarsi e strisciare | Croce | Frecce oppure WASD | Croce o levetta |
| Saltare (Beatrice: doppio salto; Virgilio, tenendo premuto: plana) | **A** | Spazio, Z | A |
| Attaccare: parole, aureola, lanterna. Tenendo premuto: colpo caricato | **B** | X | X |
| Mirare in alto; in basso mentre si salta | Su + B, Giù + B in aria | Su + X, Giù + X | Su + X, Giù + X |
| Mirare in diagonale | levetta o disco | due frecce | levetta |
| Scambiare Dante e Virgilio | **C** | C | Y |
| Potere: terzina, chitarra, scudo di luce | **D** | V, Maiusc | B |
| Borsa veloce: il gioco aspetta | Pulsante con la borsa | Q, Tab | Select |
| Entrare, parlare, leggere | Su | Su | Su |
| Scegliere e usare un oggetto (il gioco aspetta) | Su + **G** | Su + R | Su + LT |
| Beatrice: amplificatore, lancio nel pubblico (in aria) | Giù + B | Giù + X | Giù + X |
| Scendere da una passerella | Giù + A | Giù + Spazio | Giù + A |
| Pausa, salta scena | II | Invio, Esc | Start |
| Scatto e super velocità | due colpetti nella stessa direzione, poi tieni | lo stesso, oppure N, H, O | lo stesso, oppure RB |
| Mossa speciale (energia piena) | E | E, B | RT |
| Cambio arma veloce (il gioco aspetta) | **G**, «Arma + Oggetto» | R | LT |
| Oggetto in tasca | pad avanzato | G | LB |
| Schermo intero | Opzioni | F, F11 | |

Sul telefono ci sono **ventuno controller**, **diciannove copertine del cabinato** e **otto vestiti per la barra in alto** (di serie cambia col cerchio), con le luci attorno che si accendono dove si vuole: si cambiano col tasto «Pad & Skin», mentre il gioco aspetta. I tasti hanno **otto pacchetti di disegni** (dipinti, pixel, fumetto, neon, vetrata, adesivi, incisioni, come prima), **sei skin** oltre a quelle dei pad, e la lettera che si legge nei consigli. I tasti cambiano disegno con chi guida e, nei menu, dicono cosa fanno.

## Al computer

Lo schermo sta al centro di un cabinato, uno per ogni copertina, con la luce dell'ora vera. **+** e **-** cambiano la misura, **F** mette tutto schermo, **F9** fa comparire un foglio di calcolo quando arriva il capo. L'interruttore in basso funziona.

## In tre dimensioni

Dal menu, «In 3D» apre un gioco a parte in 3D vero (WebGL 2, motore nostro, nessuna libreria), rifatto da capo nella 0.1.25 e con i tre eroi nuovi dalla 0.1.26: personaggi, nemici e capi modellati, piante che si piegano quando passi, acqua che riflette il cielo, tre colpi in fila per ogni eroe, tasti e avvisi nuovi. Ci sono la selva, l'Acheronte, la bufera, Lucifero da scalare, la piazza dei nove cerchi, il Gran Premio dei Gironi, Casa Alighieri da arredare e il fotografo. Si gioca anche in due a schermo diviso e con gli occhialini rossi e blu. MENU, in alto a destra, c'è sempre: da lì si esce, si ricomincia, si cambia livello. Il 3D della 0.1.24 resta com'era: si apre dalle opzioni.

Sorgenti in `tre/`, si costruisce con `python3 tools/tre.py`; come si fanno i modelli: [docs/tecnica/07-3d-advance.md](docs/tecnica/07-3d-advance.md).

| Azione | Tastiera e mouse | Gamepad | Telefono |
| --- | --- | --- | --- |
| Muoversi | WASD o frecce | levetta sinistra | levetta |
| Girare la camera | trascinare col mouse, Q e R | levetta destra | un dito sullo schermo |
| Saltare (Virgilio plana, Beatrice salta due volte) | Spazio | A | Salta |
| Colpire, parlare, usare | X o clic | X | Colpo |
| Cambiare personaggio | C | Y | Cambio |
| Super (tre rime) | V | B | Super |
| Con gli occhi di Dante | F | R3 | Naso |
| Fotografo | P | Select | dalla pausa |

In due: il primo usa WASD, Spazio, F, G, R; il secondo frecce, Maiusc destro, Invio, Backspace, Ctrl destro. O due gamepad.

## Nuotare, volare, andare in treno

Fra un cerchio e l'altro ci sono quattro viaggi (poi si rifanno dai livelli Plus):

| Viaggio | Frecce | Salta | Colpo |
|---|---|---|---|
| A nuoto (Stige, Flegetonte) | si nuota in otto direzioni | bracciata | versi |
| In volo su Gerione | si pilota ovunque | avvitamento: schiva e rovina chi tocca | versi |
| Sui binari | avanti accelera, indietro frena, giù ci si abbassa, su o giù scelgono lo scambio | salto | versi |

## Quando la grafica impazzisce

Nelle tappe capitano crepe nel tempo, lame di luce, matite giganti e tartarughe tascabili che cambiano epoca a un personaggio o a tutto lo schermo (8 bit, 16 bit, 2.5D, quattro verdi, schizzo, dodici pixel). Due livelli ci giocano sopra: **Le porte dei secoli** (davanti a una porta si preme **Su**: muri e ponti esistono solo nella loro epoca) e **La storia dei videogiochi**, col boss **Il ladro dei colori**. Si spegne da Opzioni, Gioco, Risate e sorprese.

## La chitarra di Beatrice

Ogni tre rime raccolte c'è una terzina pronta. Più a lungo tieni premuto **D**, più ne usi:

1. **Elettrica classica** (una terzina): onda sonora tutt'intorno.
2. **Infernale** (due terzine): onda e colonne di fuoco.
3. **Angelica** (tre terzine): chitarra al cielo, fulmine e ali. Per undici secondi si vola, non si subiscono danni e i fulmini colpiscono da soli.

## Cosa c'è adesso

- Sigla d'apertura con tutti i personaggi, caricamento, introduzione a fumetti in sei vignette, filmati con dialoghi
- Livello 0, Paradiso: nuvole che svaniscono, arpe a molla, inseguimento di San Pietro
- Livello 1, Selva oscura: rovi, buio, ponti che vede solo Virgilio, le tre fiere
- Livello 2, Acheronte: zattere, pesci, obolo da trovare, Caronte in sciopero
- Livello 3, Limbo: libri giganti, inchiostro, portone a due, Minosse allo sportello
- Livello 4, Lussuria: vento, nuvola a cuore, i due amanti nella bufera
- Livello 5, Gola: budini, cuochi, brodo, Cerbero
- Livello 6, Avarizia e Stige: massi, spendaccioni, fango, Pluto banchiere
- Livello 7, Città di Dite: tombe accese, centauri, le tre Furie da imitare
- Livello 8, Malebolge: ponti a campane, il Minotauro e Gerione in volo
- Livello 9, Cocito: ghiaccio, pinguini, Anteo da grattare e Lucifero
- **Ogni livello è diviso in tre tappe**: l'inizio, uno scenario nuovo, la fine col boss. I livelli interi restano nelle opzioni
- **In italiano e in inglese** (0.1.27): menu e gioco si scelgono separati, dalle opzioni; home, manuale, guida e film compresi
- **Arrivi da vero attore** (0.1.29): otto entrate in scena, diverse per Dante, Virgilio e Beatrice
- **Gente che si offende** (0.1.29): la scala mobile da salutare, la ciambella da ringraziare, la zia che pizzica le guance e regala maglioni
- **Ombra staccabile** e **scarpe scambiate** (0.1.29), da usare come oggetti
- **Rubber hose** (0.1.30), lo stile dei cartoni animati degli anni Trenta: la quarta grafica, accanto a 8 bit, 16 bit e 2.5D. Tutto a inchiostro, occhi a spicchio, e ogni cosa balla a tempo. Quattro boss solo suoi, che cambiano forma tre volte: la Luna, il Grammofono, la Torta e la Sveglia
- **Gag del cartone** (0.1.30): incudini e pianoforti dal cielo, bocche nel terreno che ti lanciano in alto, la mano del disegnatore, il gancio del teatro e il salto a tempo. Pad, tasti, cabinato e suoni cambiano da soli
- **Gente dell'epoca** (0.1.30): sette divi inventati che ballano nei livelli Rubber hose e fanno il loro numero
- **La pellicola fa i capricci** (0.1.33), solo in Rubber hose: macchie da pulire col dito, fotogrammi che bruciano e si inceppano, pezzi ancora a matita, colore da riportare, negativo, pellicola capovolta, buco della serratura
- **Mosse da cartone** (0.1.33): sospesi sul vuoto, parata al volo sulle cose rosa, botte a fisarmonica, gambe che partono prima, assolo che fa ballare i nemici
- **Gente nuova** (0.1.33): il sole che si addormenta, lo scarpone gigante, la nuvola che ce l'ha con Dante, la talpa giornalista, il cane d'inchiostro, il rumorista che sbaglia, e un critico che dà il voto a ogni tappa
- **Dante senza cappuccio** (0.1.33): con un cuore solo l'alloro scappa, e sotto c'è lo stesso Dante coi capelli in disordine, disegnato posa per posa in 8 bit, 16 bit, 2.5D e Rubber hose
- **Il vostro eroe in Rubber hose** (0.1.33): teste, cappelli e occhiali dell'editor ridisegnati a china
- **Il gigante e le sue armi** (0.1.31): quando si diventa enormi il disegno resta nitido in ogni grafica, e crescono anche le armi
- **Tre tipi di 16 bit e tre di lettere** (0.1.31): puliti, col filtro di prima, da cartuccia; lettere a due toni, nette o tonde
- **Ogni grafica ha le sue cose** (0.1.31): storia d'inizio, pedane, terreno, schermate di caricamento. In Rubber hose anche il logo ha occhi, guanti e scarpe
- **Disegni fini sul computer** (0.1.31): il doppio dei punti anche a schermo intero, senza pesare sul telefono
- **Tutto con un tasto solo** (0.1.29): Opzioni, Gioco, Altri aiuti. Va bene qualunque tasto, o toccare dove capita
- **Sei aperture dipinte** con la barra di carico, a caso o scelte dalle opzioni
- **Assemblea dei nemici** che può finire in sciopero, scommesse e barzellette di Virgilio, compleanni, traduttore dei mostri, posta dei boss, pozzanghere, passeggiata zen
- **Scatto e super velocità** (0.1.26): ognuno corre e frena a modo suo, con muri, taxi, autovelox e ombre rimaste indietro
- **Due film animati** coi sottotitoli, da rivedere al Cinema Inferno nei Ricordi
- **Diciannove icone** dell'app fra cui scegliere, su telefono e computer
- Dieci tappe di mezzo: il Silenzio, Firenze di notte, Bagno Flegetonte, Poste Infernali, Tunnel dell'Amore (cigno), Cucina gigante, Miniera d'oro (carrello), Mercato di Dite, Luna Park di Malebolge, Pista Nera (slitta)
- Portali magici che ogni tanto fanno cilecca, 18 celebrità e 6 turisti del tempo da incontrare, 10 copie della Commedia da trovare
- Sala giochi di Caronte: undici minigiochi, anche dentro i livelli, compresa la gara di svenimenti con la giuria
- **Fra una tappa e l'altra** (0.1.23): dieci pubblicità finte, sei sipari che non si chiudono, il tuo fantasma da battere
- Barra di energia e nove mosse speciali, tre a personaggio, con la loro scenetta
- **Livelli di altro tipo**: l'ascensore delle epoche, la scalata di Lucifero, il cielo da disegnare, il sogno di chi sviene
- Tre obiettivi e un ricercato per ogni tappa, partita da tre minuti, giro d'onore coi nemici laureati
- Aiuti: «che faccio?» (tieni Su), freccia timida, bordo d'oro, striscia del percorso, lavagna in pausa, enciclopedia di Virgilio
- Fotografia in pausa con le cornici e bacheca dei bug
- **Beatrice in gabbia**: cinque tentativi di fuga giocabili fra un cerchio e l'altro, il murale, le lettere di Dante corrette in rosso, una band da reclutare e un secondo finale
- Dieci copertine dipinte da collezionare, il libro bianco che racconta la tua partita
- Compagni a scelta (gatto, gufo, Ciacco), affiatamento e mosse in coppia, fantasma maestro, correzioni a penna
- **Affari**: contrattazione in bottega, tessera a timbri, banco dei pegni, asta infernale, lista della spesa di Virgilio
- **Boss fuori serie**: il Gran Mimo che attacca con cose che non si vedono, Capaneo che si batte ignorandolo, il sumo dei golosi, il boss riciclato
- **Altre strade**: la barca del nipote di Caronte, la comitiva di turisti, il livello a terzine, carriola, altalene, quadri storti, leve bugiarde, nemici risparmiati che tornano amici
- **Musica tua**: chitarra da costruire e colorare, registratore di riff, coro dei nemici, remix dei livelli
- **Fumetto e ricordi**: tavole a fumetti giocabili, diario a vignette, storia a puntate col cinema muto, sei modi di svenire, sfondi per il telefono
- Torneo di minigiochi in quattro, ruoli scambiati, gioco con una mano sola
- **Segreti**: tre porte nascoste (sala d'attesa, dietro le quinte, Purgatorio chiuso per ferie) e Gemma Donati giocabile, con la ciabatta
- Più di trenta livelli Plus, album di figurine, juke-box, giornale del gufo coi fatti di oggi, 241 trofei, 30 pagine perdute
- Quindici armi e mosse, undici oggetti da tasca: si scelgono con la borsa veloce mentre il gioco aspetta
- Botteghe in cui entrare, sacchi di fiorini, fontane, panchine e distributori
- Guida in ventinove pagine e schede che spiegano le cose la prima volta che succedono, compreso come si batte ogni boss
- Quattro difficoltà, da super facile (ti dicono tutto) a difficile (nessuno dice niente)
- Cinque partite da scegliere, copiare, ricominciare e cancellare
- Laboratorio: creatore dell'eroe con ventotto teste, ventiquattro cappelli, dodici maschere e ogni colore per conto suo (anche con la testa da una foto), voci registrate, negozio delle mod, museo delle versioni
- Otto pacchetti di casa, officina segreta, gestore degli asset, mod e DLC: [docs/MOD.md](docs/MOD.md)

## Regole della grafica

- 320×180 pixel, ingranditi di numeri interi quando lo schermo lo permette; eroi alti 32 pixel, mattonelle 16×16
- Personaggi, oggetti e mattonelle usano una tavolozza comune di 24 colori; gli sfondi ne hanno pochi in più
- **Super 2.5D** (0.1.16): disegni a quattro volte la misura logica in `assets/super/`, chiusi da `tools/super.py` in `museo/super-grafica.js`, che il gioco carica solo quando serve; luci, ombre, acqua e primo piano in `src/supera.js`
- A 16 bit ogni disegno ha il doppio dei punti (`assets/hd/`), con luci e ombre calcolate dal motore, e gli sfondi sono dipinti a 640×360
- 60 passi al secondo fissi, al massimo tre versi sullo schermo
- Quattro canali audio: due onde quadre, una triangolare, un rumore. Tutte le musiche sono originali; il tema dei boss cita il *Dies irae* medievale

## Cartelle

```
index.html      il gioco pronto (generato)
gestore.html    il gestore degli asset e dei pacchetti (generato)
src/            codice: motore, livelli, testi, personaggi, boss, scene, sigla, cornice, audio, pacchetti, officina
dlc/            pacchetti di casa (.dcw), buoni anche come esempio
museo/          tutte le versioni di prima, com'erano (tools/museo.py)
assets/         sprite, mattonelle, sfondi, ritratti, cornice da sala giochi (PNG) e foglio completo
android/        app Android (una sola schermata, senza librerie)
desktop/        app per Windows, Linux e Mac (Electron) e installatore per Windows
sito/           versione web su adonisgagliardi.com, coi salvataggi a codice, pagina di presentazione e libretto
linux/          pacchetti AppImage, .deb, .rpm, .tar.gz e PKGBUILD
tools/          pixel.py disegna mattonelle e font, icone.py le icone, build.py crea index.html
tests/          prove automatiche
docs/           come installare, come si fanno i disegni, bozze
CLAUDE.md       contesto e regole per chi lavora al progetto (con PIANO_LAVORO.md)
```

Dopo una modifica: `python3 tools/pixel.py && python3 tools/ritocchi.py && python3 tools/varianti.py && python3 tools/nuovi.py && python3 tools/teste.py && python3 tools/build.py`
(serve Python con Pillow). Pacchetti di casa: `tools/dlc.py`. Trailer, foto e pagine: `tools/trailer.mjs`, `tools/foto.mjs`, `tools/pagine.py`.

## Nuova versione

1. Cambia `VERSIONE` in `src/core.js` (sempre di 0.0.1) e scrivi le novità in `CHANGELOG.md`
2. `python3 tools/build.py`, prove, commit e push
3. GitHub Actions (`crea-app.yml`) compila tutto e pubblica la Release

Finché nei Secrets del repository non c'è la firma definitiva, l'APK si installa accanto a quella futura: ha un identificativo a parte.

## Prove

Servono Node e Playwright.

- `node tests/percorso.mjs` controlla che uscite e oggetti di ogni livello siano raggiungibili
- `node tests/partita.mjs` gioca una partita intera, dalla sigla al finale
- `node tests/capi.mjs` batte gli otto boss nuovi, ognuno col suo trucco
- `node tests/luoghi.mjs` prova crollo, scale, correnti, teatro, treno, calendario
- `node tests/bonus.mjs` prova sogno, ascensore, scalata, cielo, gente e nemici nuovi, obiettivi, aiuti, foto, bacheca, partita veloce
- `node tests/consigli.mjs` prova difficoltà, consigli, schede dei boss, partite, mira, colpo caricato, copertine
- `node tests/segreti.mjs` prova le porte segrete e Gemma
- `node tests/carattere.mjs` prova diario, tavole, liuteria, riff, svenimenti, torneo e ruoli scambiati
- `node tests/nemesi.mjs` prova i boss fuori serie, gli affari e le strade nuove
- `node tests/amici.mjs` prova la gabbia, la band, le copertine, i compagni, il duetto e il finale doppio
- `node tests/laboratorio.mjs` prova creatore, foto, voci (microfono finto), negozio, pacchetti, duello rapido e museo
- `node tests/trovate.mjs` prova le novità della 0.1.23: statua, gabbiano, metronomo, virgola, meteo, fantasma, colori, Gran Mimo (un pilota lo batte), gara di svenimenti, pubblicità, sipari, giornale, impronte
- `node tests/regia.mjs [cartella]` prova la Regia, la dashboard del sito, da cima a fondo; `android.mjs` controlla che l'app apra ogni file del gioco
- `node tests/nuove33.mjs [cartella] [nomi]` prova le gag Rubber hose della 0.1.33, una per una, e le fotografa
- `node tests/tagli.mjs [cartella]` controlla che Dante senza cappuccio e gli eroi coi vestiti rovinati non escano tagliati, in ogni grafica
- `node tests/novita31.mjs` prova le novità della 0.1.31: gigante, tipi di 16 bit e di lettere, disegni fini, logo vivo, fiancate; `apertura.mjs` le schermate di caricamento
- `node tests/nuove29.mjs [cartella] [8|16|32]` prova le sorprese della 0.1.29, gli arrivi e il gioco con un tasto solo; `pad29.mjs` i ventuno pad su sette schermi; `pillole.mjs` i pulsanti in basso in ogni schermata; `apertura.mjs` le aperture
- `node tests/eroe.mjs` prova il personaggio su misura: ogni posa, ogni testa con ogni cappello, nessun blocco, e la pausa
- `node tests/musica.mjs` prova che la musica si fermi e riparta pulita, senza note tenute, anche se il gioco si blocca un attimo
- `node tests/uscite.mjs` prova col dito che da ogni minigioco si esca, in tutte le misure di telefono
- `node tests/scatto.mjs` prova scatto, super velocità, frenate, incidenti, bordi gentili e sogno (con una cartella fa anche le foto)
- `node tests/film.mjs` prova film, sottotitoli e Cinema Inferno; `node tests/chiavi.mjs` e `node tests/coda.mjs` le novità piccole
- `node tests/folla.mjs` prova nemici e personaggi nuovi
- `node tests/armi.mjs` prova ogni arma, ogni oggetto e le scenette
- `node tests/meccaniche.mjs` prova portoni a due, vento, inchiostro, libri, officina, pacchetti e sfide
- `node tests/sito.mjs` prova server, salvataggi, pubblicazione dei pacchetti e pagine
- `node tests/telefono.mjs` prova croce e tasti a sfioramento su telefono (in piedi e sdraiato), telefono piccolo e tablet

## Crediti

Un gioco di **AdoniS4U**.
Personaggi e versi vengono dalla *Commedia* di Dante Alighieri.
