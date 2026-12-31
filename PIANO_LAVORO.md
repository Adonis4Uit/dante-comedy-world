# Piano di lavoro

Ultimo aggiornamento: 31 dicembre 2026, sera. Versione: **0.1.22**. Prossima: **0.1.23, le prime idee della scheda «100 idee nuove»** (approvate tutte), poi manuale e guida strategica in PDF, mini sito e home page. **Il 3D è fermo** finché Adonis non dice di riprenderlo («la parte 3D vediamo dopo»).

## Cosa c'è già
Dieci cerchi in trenta tappe, tre grafiche (8 bit, 16 bit, super 2.5D), tutti i boss, sala giochi, laboratorio, museo, salvataggi col codice, app per tutto. Elenco completo nel `README.md`, storia in `CHANGELOG.md`.
Con la 0.1.15: quindici pad, nove copertine del cabinato, barra in alto nuova, acqua rifatta, mira in alto e in diagonale, colpo caricato, cambio arma veloce, quattro difficoltà, consigli a fumetto, boss spiegati, cinque partite, intervista rifatta.

Con la 0.1.16: super grafica 2.5D, scelta della grafica alla prima apertura, super salto e volo a libro aperto, barra stretta di serie, copertine sempre intere, tablet e computer sistemati.

Con la 0.1.17: Stige e Flegetonte a nuoto, volo su Gerione, ferrovia delle anime, otto copertine nuove (tre dantesche), cinque pad con la levetta, sette vestiti della barra, cinque cartoline.

Con la 0.1.18 (correzioni chieste da Adonis dopo la prova sul telefono): luci dei riquadri al posto giusto e spegnibili, abiti della bottega anche in 2.5D, pose di mira in su, in diagonale e in giù per i quattro eroi, naso di Virgilio uguale in tutti i ritratti, scelta della grafica rifatta.

Con la 0.1.19 (la grafica impazzisce, da un'idea di Adonis): sette sorprese che cambiano epoca durante le tappe, Le porte dei secoli, La storia dei videogiochi col ladro dei colori, regola del minuto, scontrino, bolletta, reclami, Dante che fa il figo, tasti che si consumano, vibrazione del terreno.

Con la 0.1.20: faccia intera nella barra in alto e tasti in una linguetta sotto alle caselle.

Con la 0.1.21: il gioco in 3D vero (cartella `tre/`), con selva, Acheronte, bufera, Lucifero, piazza, Gran Premio, Casa Alighieri, fotografo, due giocatori e occhialini. Idee realizzate: 15 il mondo che gira di lato, 16 con gli occhi di Dante, 17 arrampicata su Lucifero, 18 Gran Premio dei Gironi, 19 in due sullo stesso computer, 20 occhialini rossi e blu, 21 la piazza dei nove cerchi, 22 fotografo dell'Inferno, 23 Casa Alighieri

Con la 0.1.22 (dopo la prova di Adonis): schermata iniziale «La grande discesa», cabinato sul computer con misura regolabile e diciassette illustrazioni, disegni nitidi (speciali, combo, primi piani, sigla, logo, eroi a 8 punti), naso di Virgilio come nei ritratti, gargoyle, aureole, colpo caricato spiegato, uscita dai minigiochi, compagno che si abbassa, niente cose per aria, schermo bianco corretto. Idee fatte della scheda nuova: 1, 3, 6, 7, 8.

## 0.1.23 in corso: dove sono arrivato (31 dicembre, ore 18:15)
Tutto il lavoro è nel ramo **`lavoro`** (il ramo `main` è fermo alla 0.1.22 pubblicata: 11 file su 11 nella Release, sito e versione giocabile aggiornati). Per ripartire: `git clone`, poi `git checkout lavoro`. Su `main` si spinge solo al rilascio.

**Fatto**
- [x] Disegni nuovi nelle tre grafiche, già importati (`tools/arte/nuovi23.py`, foglio `s31`): `nemici/statua0-3`, `nemici/gabbiano0-3`, `boss/mimo0-7`, `gente/giudice0-2`, `scena/metronomo`, `virgolona`, `paletta` (paletta del voto con la faccia vuota), `faro23`, `gazzetta`, `icone/metronomo`, `icone/virgolona`. **Guardano tutti a destra**: i nemici vanno in `DESTRI9` (già fatto), il boss si gira da solo
- [x] `src/trovate.js` scritto, **mai provato**: 16 statua che bara `Ⴀ`, 21 gabbiano ladro `Ⴁ` col nido `Ⴂ`, 59 metronomo, 66 virgola gigante, 72 previsioni sbagliate, 74 risate registrate, 84 fantasma, 98 colori per chi li vede male
- [x] `src/mimo.js` scritto, **mai provato**: 29 il Gran Mimo (muro, corda, scala, cassa, cartelli da film muto), arena PLUS, battute, cinque trofei

**Da fare, in ordine**
1. `tools/build.py`: in `order`, dopo `'risate'`, aggiungere `'trovate', 'mimo', 'giuria', 'intermezzi'`
2. `src/audio.js`, tabella `FX`: manca il suono `risata9` (risate registrate); controllare che esistano `applauso9` e `scatto2`
3. `src/scenes.js`: chiamare `drawFantasma(this, cx, cy)` nel mondo, prima degli eroi; in `risate9()` le voci `PREVISIONI DEL TEMPO` (`nometeo`), `RISATE REGISTRATE` (`norisate`), `IL TUO FANTASMA` (`nofantasma`), `INTERMEZZI FRA LE TAPPE` (`nospot`) e `CANCELLA I FANTASMI` (`cancella23`); nelle opzioni dell'immagine `COLORI PIÙ CHIARI` (`cambiaColori`, `nomeColori`); tutto anche in `OPZ_BASE`; `mettiColori()` in `applyOpz` e all'avvio (la tela ha id `schermo`)
4. `src/tappe.js`: `Ⴀ`, `Ⴁ` e `Ⴂ` in `VICINI9` (il nido va su una piattaforma, quindi un pezzo in `GROSSI9`); note in `NOTE9` (`aiuti.js`), consiglio di `IL GRAN MIMO` in `COME` (`consigli.js`)
5. `src/giuria.js`: 78 gara di svenimenti, undicesimo gioco. `class X extends Gioco` (va esportata da `giochi.js`), cinque svenimenti, tre colpi a tempo ciascuno (sospiro, mano sulla fronte, caduta), stile dell'effetto con `drawSvieni` (tranne `muto`, che copre lo schermo), voti dei tre giudici con le palette. In `SalaGiochi` i numeri 10, 9 e 5 scritti a mano diventano `GIOCHI.length`
6. `src/intermezzi.js`: 73 dieci pubblicità finte e 100 sipario fra le tappe (un personaggio non vuole uscire di scena: gancio, scopa, popcorn, sipario in testa). Un terzo delle volte spot, un terzo sipario, un terzo niente; si aggancia in `regia.js` dove parte `CartaTappa`; si salta con A
7. 71 titoli di giornale: `Giornale` in `premi.js` c'è già, si aggiungono titoli. 94 impronte: `drawOrme` in `finezze.js` c'è già, si completa. Dirlo ad Adonis
8. Prove nuove, foto nelle tre grafiche (telefono in piedi, sdraiato, computer), guida, CHANGELOG, documenti, rilascio

## Da far provare ad Adonis (0.1.22)
- [ ] Telefono: titolo nuovo, aureola che gira, combo finale col primo boss, compagno abbassato, uscita dai minigiochi
- [ ] Computer: cabinato (misure con + e -, F, F9, interruttore), nitidezza del gigante e delle scritte
- [ ] Naso di Virgilio: va bene così? (in Opzioni restano il gigante e quello di prima)

## Il 3D che manca (fermo)
- [ ] I cinque cerchi sbarrati in piazza: Gola, Avarizia, Ira, Eresia, Malebolge. I cieli ci sono già in `tre/dati/` (gola, avarizia, stige, dite, malebolge)
- [ ] Provarlo su telefoni e computer veri: velocità, comodità dei tasti, occhialini
- [ ] Altre piste e altri mezzi per il Gran Premio, altri mobili, nemici e boss degli altri cerchi

## 3D Advance (versione a parte, più realistica)
- [x] Dante, Beatrice, Virgilio: modello, scheletro, facce che si muovono, chitarra nuova, vetrina «Gli eroi da vicino»
- [x] Prima prova di Adonis sul telefono: cielo nero e aloni bianchi. Causa trovata, riprodotta e corretta (`tests/telefono3d.mjs`)
- [ ] Seconda prova di Adonis: dice se ora si vede bene e se va liscio
- [ ] Decidere come uscire: pacchetto a parte dentro l'app o solo sul sito
- [ ] Prossimi personaggi: 14 crediti l'uno, prima si chiede (proposta: Lucifero, Caronte, la lupa, il diavoletto)
- [ ] Terreni, alberi e oggetti con rilievo vero (generazione illimitata delle immagini, nessun credito)

## Richieste di Adonis del 30/12, ore 21:38
- [x] Documentazione tecnica completa di tutto (motore, 3D, livelli, storia dal giorno 1, idee future), guide di installazione per ogni sistema con i comandi
- [ ] Manuale del gioco «stupendo», stampabile, in PDF; poi in inglese. Pronto: `tools/guida/mappe.mjs` fotografa tutte le mappe in super grafica (`node tools/guida/mappe.mjs /tmp/guida`); due copertine generate, job Higgsfield `443d7364-538b-45ec-8532-7fa945c0122a` (manuale) e `2c9519e4-ffdb-4c08-ad0f-5edd84ca2032` (guida)
- [ ] Guida strategica in PDF, come quelle ufficiali: mappe, segreti, boss
- [ ] Mini sito `/dantecomedyworld/dcw-manual`, da sfogliare, stampare e scaricare
- [ ] Home page del gioco «strafiga, piena di animazioni, un po' gioco, un po' fumetto, coi personaggi e le battute». A un indirizzo suo finché Adonis non dice di metterla come pagina principale

## 0.1.23 e seguenti: le 100 idee nuove, tutte approvate
Elenco completo in `docs/IDEE-100.md` (le spunte anche nel piano privato, scheda «100 idee nuove»). Si fanno a gruppi di dieci o quindici per versione, mescolando i tipi (qualche risata, un boss, un livello, un oggetto, una cosa di grafica). Primo gruppo proposto: 71 titoli di giornale, 72 previsioni sbagliate, 73 pubblicità finte, 78 gara di svenimenti, 84 contro il tuo fantasma, 59 metronomo, 66 virgola gigante, 16 statua che bara, 21 gabbiano ladro, 29 il Mimo boss, 94 impronte, 100 sipario fra le tappe.

## Dalle schede di prima: mostri, boss, viaggi, luoghi
- [ ] Viaggi 24–30, mostri 32, 34–38, boss 39, 41, 43, 44, livelli 45–53, personaggi 54–60, Minosse ti giudica 68 (opzionale, non sempre), livello al contrario 70, palestra su misura 72, la copia firmata da nascondere e collezionare 73, finali diversi 74 (spenti di serie, si accendono dalle opzioni), album delle cartoline 76, Dante sulla schermata del telefono 80

## Dopo
- [ ] **Battaglie a turni** in stile fumetto: modalità a parte, e dentro i livelli quando si incontra un gruppo (il cerchio si chiude e si riapre sulla battaglia). Squadra di due o tre in prospettiva, punti vita, armi, magie, oggetti. Nomi e aspetto nostri
- [ ] **Compagni che seguono** e si scambiano, ognuno con la sua abilità
- [ ] **Editor dei livelli**: disegnare, provare, condividere
- [ ] Facce e sprite a 8 e 16 bit ancora migliori (tenendo quelli di adesso)
- [ ] Super grafica: disegni 2.5D anche per le varianti vecchie e i pacchetti (adesso restano in pixel)

## Idee approvate
Testi completi e spunte nel piano privato di Adonis, nelle schede con i nomi qui sotto. Le idee non spuntate stanno in «Da rivedere».

- **100 idee nuove** (31 dicembre): tutte. Fatte: 1, 3, 6, 7, 8
- **80 idee nuovissime**: 67 su 80 (non approvate: 4, 10, 12, 31, 33, 40, 42, 66, 67, 69, 71, 75, 77, spostate in «Da rivedere»). Le modifiche di Adonis alle voci 63, 68, 73, 74, 78, 79 sono scritte nel piano e valgono
- **100 idee fresche**: tutte tranne 1, 4, 55, 67, 84, 88, 95
- **Altre 60 idee** (con le 10 sulle copertine): tutte tranne 9, 10, 35, 40, 63, 65

## Da provare su apparecchi veri
Telefono Android vero con ogni pad, app per Windows e Mac, gamepad. Super grafica su telefoni vecchi: velocità, e se scatta da sola la versione leggera.

## Messaggio di ripartenza
Da incollare in una chat nuova di Claude, su qualsiasi account:

> Continuiamo **Dante Comedy World**, il mio platform comico. Repo pubblica: `https://github.com/Adonis4Uit/dante-comedy-world`. Clona la repo, passa al ramo `lavoro` (lì c'è la versione in corso) e leggi prima `CLAUDE.md`, poi `PIANO_LAVORO.md` e `docs/ARTE.md`: lì ci sono regole, struttura, come si costruisce, si prova e si pubblica, come si fanno i disegni con Higgsfield (sempre con le generazioni illimitate, `use_unlim: true`, due alla volta) e cosa manca. Riparti dalla prima voce non spuntata senza farmi domande inutili.
>
> Mi servono collegati: GitHub (accesso in scrittura alla repo), Higgsfield (il mio account, con i riferimenti già pronti), Hostinger (solo per aggiornare la cartella del gioco sul sito, senza toccare altro) e i documenti di Claude per il piano privato `https://claude.ai/artifact/XB39p4bJMwuCf13bhR1JHA`. Se qualcosa non è collegato, dimmelo e vai avanti col resto.
>
> Rispondimi in italiano, breve e diretto. Non togliere mai niente di quello che c'è. Dante e Virgilio non hanno barba né baffi. Se hai un modo migliore di fare qualcosa, usalo e scrivilo in `CLAUDE.md`. A fine sessione aggiorna `PIANO_LAVORO.md` e ridammi il messaggio di ripartenza.
