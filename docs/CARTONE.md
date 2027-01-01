# Il cartone anni '30 (quarta grafica)

Chiesto da Adonis il 1 gennaio 2027: una modalità in più accanto a 8 bit, 16 bit e 2.5D, nello stile dei cartoni animati fra gli anni '20 e '50. Prove di stile nel ramo `arte`, cartella `cartone30/`.

## Scelte già fatte
- **Personaggi**: quelli della prova 6, inchiostrati e cattivelli. Sempre senza barba, baffi e pizzetto Dante e Virgilio; Beatrice con una coda sola, lentiggini, chitarra elettrica.
- **Mondo**: quello della prova 15. Tutto è vivo e balla a tempo: alberi, lapidi, luna, monete, piattaforme, terreno.
- **Colori**: Alba rosa, versione **H1** (`alba-H1` nel ramo `arte`), scelta da Adonis: rosa e malva, sole corallo, tronchi prugna, erba verde petrolio, contorni d'inchiostro grossi, ombre nere piene, colori piatti.

- **Occhi a spicchio**: la regola numero uno (Adonis, 1 gennaio 2027). Ovale bianco, pupilla nera e alta con una fetta tagliata, come una torta. Ce l'hanno **tutti**: eroi, nemici, comparse, alberi, lapidi, luna, monete, libri, porte, panchine. Mai occhi con l'iride, mai il puntino bianco tondo. Il foglio di riferimento è `cartone30/occhi.png` nel ramo `arte`.

## Com'è fatto nel codice (dalla 0.1.30)
- Il motore è quello della 2.5D: `save.grafica = 32` più `save.cart30 = 1`. Nei menu è la grafica 30: `graficaOra()`, `segnaGrafica(v)`, `accendi30(si)`. `cartone()` dice se è accesa.
- `src/cartone.js`: caricamento del pacchetto `museo/cartone.js`, **inchiostratore** (chi non ha il disegno nuovo viene ripassato a china partendo dal 2.5D, con `china30`), ballo a tempo (`battito30`, tabella `BALLO`, secondo fotogramma `nome#2`), terreno (`terra30`), passerelle (`asse30`), pellicola (`pellicola30`), occhi a spicchio messi da soli sugli oggetti (`occhi30`, `apreOcchi30`, chi non li vuole sta in `CIECHI30`), iride e cartelli del cinema muto.
- `src/luna30.js`: i boss del cartone. `DOVE30` dice quale boss sta in quale cerchio; dove non c'è restano quelli di sempre, inchiostrati. Il primo è la **Luna** (piena con la tromba, spicchio bumerang, luna nuova che si porta via la luce).
- `audio.js`, `grammofono30`: la stessa melodia suonata dall'orchestrina, con gli ottavi zoppicanti e il fruscio.
- I disegni stanno in `assets/cartone/` (fogli `.webp` e `cartone.json`), si chiudono con `python3 tools/cartone.py`. Prova: `node tests/cartone.mjs [cartella]`.

## Come si fanno i disegni
1. `python3 tools/arte/cartone/griglia.py CARTELLA`: mette in griglia i disegni 2.5D che mancano.
2. Ogni griglia si ridisegna nello stile giusto, con accanto un foglio già fatto e il foglio degli occhi. Si guarda ogni foglio: occhi, mani, barbe, code.
3. `cart30.py` taglia e impacca (`Z=5`), `unisci.py` mette tutto in `assets/cartone/`, `terra30.py` fa il terreno, `font30.py` le lettere.
Fogli originali e griglie: ramo `arte`, cartella `cartone30/`.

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
