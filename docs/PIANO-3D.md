# Il 3D da rifare: tutto quello che ha chiesto Adonis (2 gennaio 2027)

**Quando:** dopo aver finito la home e il gioco normale (0.1.33). Parole sue: «prima finisci la home, finisci tutto quello che stai facendo in app… e dopo ci concentriamo sul 3D».
**Regola generale:** «un super mega upgrade grafico da urlo, tutto fluido, bellissimo, privo di bug grafici». Ogni immagine e ogni posa si guarda ingrandita prima di mandargliela. I personaggi si fanno vedere **prima** di metterli nel gioco.

## L'elenco
### 1. I tre personaggi, da zero
- [ ] Quelli di adesso sono pieni di imperfezioni, strani, non belli: si rifanno tutti e tre. Traguardo: le locandine `assets/fumetto/posa-*.webp`.
- [ ] Gambe e braccia che si muovono bene, in ogni mossa.
- [ ] **Espressioni**: occhi, bocca, sopracciglia, che cambino con quello che succede.
- [ ] **Come reggono le cose**: lanterna, penna e soprattutto la **chitarra di Beatrice**, che già nella schermata iniziale è tenuta male.
### 2. Animazione iniziale e pagina di avvio
- [ ] Dante e Virgilio scappano senza muovere gambe e braccia: tutto statico. Da rifare viva.
- [ ] La pagina di avvio (titolo, tre eroi, tasti) è brutta: da rifare. I tasti coprono i piedi degli eroi.
### 3. Come si gioca
- [ ] Salto, corsa, cambio e tutte le mosse: brutte da vedere e da giocare. Rifare sensazione e animazioni.
- [x] Quando si casca: brutto. → fischio, panico, e si torna su dentro una **bolla di sapone** (`inBolla`, `passoBolla` in `tre/eroi.js`).
- [x] Quando si torna in vita: **non deve lampeggiare**. → la bolla scende dal cielo sul segno lasciato; chi è colpito ha tre stelline che girano in testa. Il nero è un cerchio che si chiude sul protagonista (`Schermo.velo`).
- [x] Il compagno dietro lampeggia, trema (anche a ripetizione) e ha errori grafici. → riscritto: due stati soli, accelera e frena davvero, si scansa dai muri piano.
- [x] Chi guida si ferma e il compagno spesso continua a correre.
### 4. I comandi sotto
- [x] Difficili da premere, poco precisi, mal messi: a volte non si riesce a saltare. → un tocco più corto di un quadro si perdeva: adesso conta. Un foglio solo prende i tocchi e sceglie il tasto più vicino; si scivola da un tasto all'altro. Prova: `node tests/tre-dita.mjs`.
- [x] Veste nuova: sigilli di ceralacca, leva con la pianta dell'Inferno e il naso di Dante che punta dove si va. **Quelli di prima restano** (Opzioni, «Schermo e tasti»: smalto), con la stessa precisione.
- [x] Dire a chi gioca che la telecamera gira a 360 gradi, sia col dito sia con dei **tasti in basso**. → leva piccola con l'occhio; due tocchi e torna dietro. La prima volta compare un avviso.
### 5. La parte alta e le scritte
- [x] Barra in alto rifatta: pergamena, cuori, fiorini, rime, pagine, tempo, quanto manca alla porta, compagno.
- [x] Il cerchio col ritratto taglia il disegno. → nicchia gotica, col naso e il cappuccio che sporgono.
- [x] Scritte, vignette, fumetti, dialoghi e menu a cartone (`tre/stile34.css`).
### 6. Il mondo
- [x] Bandiera (gonfalone che si srotola), cuori con le ali, soffi di vento a nastri, stoffe coi colori giusti (da dietro diventavano bianche: luce di bordo).
- [x] Tutto il 3D in inglese: le lingue sono quelle del gioco (`lingue/en.json`, `tools/tre.py` lo dice se manca qualcosa).
- [ ] Oggetti, cuori, bandiere, ambienti: tutto molto più bello. (Nelle foto: la bandiera è un rettangolo rosa piatto che copre gli eroi; cristalli, pedane e tubi del vento sembrano senza rifiniture.)

## Cause già trovate nel codice (da correggere)
- **Tremolio su molti telefoni**: il gioco avanza a 60 passi al secondo fissi e disegna l'ultimo passo così com'è (`giro9` in `tre/main.js`). Sugli schermi a 90 e 120 Hz qualche quadro si ripete e tutto sembra tremare. Serve un passo lungo quanto il quadro vero, o una via di mezzo fra i due ultimi passi.
- **Compagno che trema o corre da fermo**: `Compagno.passo` (`tre/eroi.js`) segue le orme di chi guida; quando chi guida si ferma restano orme fra 0,4 e 1,45 metri, lui va «di fianco», la distanza torna a crescere e riparte a seguire: un ciclo senza fine. Va riscritto a stati (fermo / segue), con una sola decisione quando ci si ferma.
- **Lampeggio**: chi è appena tornato in vita o colpito diventa trasparente 14 volte al secondo (`a.o = … { al: .35 }` in `stato()`). Da sostituire con una bolla o un bordo di luce.
- **Cambio rotto di continuità**: il verso in cui guarda il compagno cambia regola sopra e sotto mezzo metro al secondo.

## A che punto è (2 gennaio 2027, ramo `tre34`)
- I disegni di partenza dei tre eroi ci sono, controllati: di fronte, di tre quarti e Beatrice di spalle (lavori `d4c3f641`, `16558e24`, `0390cceb`, `41b9d753`, `1f185955`, `f6ed650d` nell'account delle immagini).
- Gli spazi gratuiti (TRELLIS 2, Hunyuan3D) rispondono, ma senza account il limite è finito. Strade: crediti col suo sì, oppure li usa lui dal telefono col suo account e manda i file `.glb`.
- Misure: `/passo` del tempo lungo quanto il quadro vero (`giro9`), salto con la cima più morbida e discesa più svelta, bordi che perdonano, camera che si alza invece di entrare nei muri.

## Strade per i modelli nuovi
| Strada | Costo | Note |
|---|---|---|
| Spazi pubblici e gratuiti (TRELLIS 2, Hunyuan3D 2.1), raggiungibili dalla sandbox | niente | da provare per primi, con immagini nuove a braccia aperte |
| Rodin 2.5, fino a cinque viste | 12,5 crediti a personaggio | **solo col suo sì** |
| IDOL Max, con scheletro e quattro animazioni | 11 crediti a personaggio | **solo col suo sì** |
| Solo lo scheletro | 5 crediti | **solo col suo sì** |
Il 2 gennaio nel suo conto c'erano 68 crediti. I modelli di adesso vanno tenuti come scelta nelle opzioni («Eroi»), come quelli di prima.
