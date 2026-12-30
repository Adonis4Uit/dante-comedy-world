# Piano di lavoro

Ultimo aggiornamento: 30 dicembre 2026. Versione pubblicata: **0.1.15**. Prossima: **0.1.16, super grafica 2.5D**.

## Cosa c'è già
Dieci cerchi in trenta tappe, 8 e 16 bit, tutti i boss, sala giochi, laboratorio, museo, salvataggi col codice, app per tutto. Elenco completo nel `README.md`, storia in `CHANGELOG.md`.
Con la 0.1.15: quindici pad, nove copertine del cabinato, barra in alto nuova, acqua rifatta, mira in alto e in diagonale, colpo caricato, cambio arma veloce, quattro difficoltà, consigli a fumetto, boss spiegati, cinque partite, intervista rifatta.

## 0.1.16: super grafica 2.5D (in corso)
Terza scelta oltre a 8 e 16 bit: personaggi, nemici, oggetti e mondo come statuine 3D. Metodo in `docs/ARTE.md`.

- [x] Stile deciso (foglio di Dante) e fogli di riferimento nel ramo `arte`
- [x] Generati: Dante (4 fogli), Beatrice (4), Virgilio (3), nemici (12 su 13), boss (6)
- [ ] Da rifare: San Pietro, i cinque disegni devono avere lo stesso vestito azzurro
- [ ] Da generare: comparse (8 fogli), scena (7), icone (2), ritratti (5), ospiti (2), celebrità (4), Gemma, abiti, mattonelle, piattaforme, effetti, sfondi a strati
- [ ] Ritaglio automatico dei fogli con i nomi giusti, e controllo di ogni faccia
- [ ] Motore: terza grafica in `GRAFICHE` (`src/scelte.js`), buffer 1280×720 (`Z = 4`), disegni quattro volte la misura logica con lo stesso nome; chi non ce l'ha usa quello a 16 bit
- [ ] Luce dinamica, nebbia, primo piano, profondità; pacchetto scaricato a parte per non appesantire
- [ ] Abilità che si imparano andando avanti: super salto diverso per ognuno, Dante plana con la Divina Commedia aperta
- [ ] Le idee approvate (sotto)

## 0.1.17 e dopo
- [ ] **Battaglie a turni** in stile fumetto: modalità a parte, e dentro i livelli quando si incontra un gruppo (il cerchio si chiude e si riapre sulla battaglia). Squadra di due o tre in prospettiva, punti vita, armi, magie, oggetti. Nomi e aspetto nostri
- [ ] **Compagni che seguono** e si scambiano, ognuno con la sua abilità
- [ ] **Editor dei livelli**: disegnare, provare, condividere
- [ ] Facce e sprite a 8 e 16 bit ancora migliori (tenendo quelli di adesso)

## Idee approvate
Testi completi e spunte nel piano privato di Adonis, nelle schede con i nomi qui sotto. Le idee non spuntate stanno in «Da rivedere».

- **100 idee fresche**: tutte tranne 1, 4, 55, 67, 84, 88, 95
- **Altre 60 idee** (con le 10 sulle copertine): tutte tranne 9, 10, 35, 40, 63, 65

## Da provare su apparecchi veri
Telefono Android vero con ogni pad, app per Windows e Mac, gamepad.

## Messaggio di ripartenza
Da incollare in una chat nuova di Claude, su qualsiasi account:

> Continuiamo **Dante Comedy World**, il mio platform comico. Repo pubblica: `https://github.com/Adonis4Uit/dante-comedy-world`. Clona la repo e leggi prima `CLAUDE.md`, poi `PIANO_LAVORO.md` e `docs/ARTE.md`: lì ci sono regole, struttura, come si costruisce, si prova e si pubblica, come si fanno i disegni con Higgsfield (sempre con le generazioni illimitate, `use_unlim: true`, due alla volta) e cosa manca. Riparti dalla prima voce non spuntata senza farmi domande inutili.
>
> Mi servono collegati: GitHub (accesso in scrittura alla repo), Higgsfield (il mio account, con i riferimenti già pronti), Hostinger (solo per aggiornare la cartella del gioco sul sito, senza toccare altro) e i documenti di Claude per il piano privato `https://claude.ai/artifact/XB39p4bJMwuCf13bhR1JHA`. Se qualcosa non è collegato, dimmelo e vai avanti col resto.
>
> Rispondimi in italiano, breve e diretto. Non togliere mai niente di quello che c'è. Dante e Virgilio non hanno barba né baffi. Se hai un modo migliore di fare qualcosa, usalo e scrivilo in `CLAUDE.md`. A fine sessione aggiorna `PIANO_LAVORO.md` e ridammi il messaggio di ripartenza.
