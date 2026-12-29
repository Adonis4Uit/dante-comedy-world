# Dante Comedy World

Platform comico in stile 8 bit. Beatrice, chitarrista punk, evade dal Paradiso perché ci si annoia, si intrufola nell'Inferno e viene catturata da Lucifero. Tocca a Dante, che sviene per un nonnulla, scendere a riprenderla con un Virgilio che ha fatto questo tour troppe volte.

**Per giocare:** apri `index.html` in un browser. È un file unico: niente da installare, funziona anche senza rete.

![Gli sprite del gioco](assets/_foglio_completo.png)

## Comandi

| Azione | Telefono | Tastiera |
| --- | --- | --- |
| Muoversi | ◀ ▶ | Frecce oppure A D |
| Saltare (Beatrice: doppio salto) | Tasto grande ⬆ | Spazio, Z |
| Verso di Dante / aureola di Beatrice | Tasto penna o aureola | X |
| Terzina e chitarra | Tieni premuto lo stesso tasto, poi lascia | X tenuto |
| Chiamare Virgilio | Il suo ritratto | C |
| Pausa, salta scena | II | Invio |

Funziona anche con un gamepad.

## La chitarra di Beatrice

Ogni tre rime raccolte c'è una terzina pronta. Più a lungo tieni premuto, più ne usi:

1. **Elettrica classica** (una terzina): onda sonora tutt'intorno.
2. **Infernale** (due terzine): onda e colonne di fuoco.
3. **Angelica** (tre terzine): chitarra al cielo, fulmine e ali. Per undici secondi si vola, non si subiscono danni e i fulmini colpiscono da soli.

## Cosa c'è nella prima parte

- Schermata di caricamento, introduzione a fumetti in sei vignette, filmati con dialoghi
- Livello 0, Paradiso: nuvole che svaniscono, arpe a molla, inseguimento di San Pietro
- Livello 1, Selva oscura: rovi, buio, lanterna di Virgilio, passaggi segreti, le tre fiere
- Livello 2, Acheronte: zattere, pesci, obolo da trovare, Caronte in sciopero
- Nove pagine perdute, tre toppe punk, bottega di Caronte, mappa, galleria di tutti gli sprite
- Finita la prima parte, si rigioca con Beatrice

Sprite, sfondi, mattonelle e ritratti dei livelli 3–9 sono già pronti in `assets/`: si vedono nella Galleria del gioco.

## Regole 8 bit

- 320×180 pixel, ingranditi di numeri interi quando lo schermo lo permette; eroi alti 32 pixel, mattonelle 16×16
- Personaggi, oggetti e mattonelle usano una tavolozza comune di 24 colori; gli sfondi ne hanno pochi in più
- 60 passi al secondo fissi, al massimo tre versi sullo schermo
- Quattro canali audio: due onde quadre, una triangolare, un rumore. Tutte le musiche sono originali; il tema dei boss cita il *Dies irae* medievale

## Cartelle

```
index.html      il gioco pronto (generato)
src/            codice: motore, livelli, personaggi, boss, scene, audio
assets/         sprite, mattonelle, sfondi, ritratti (PNG) e foglio completo
tools/          pixel.py disegna mattonelle e font, build.py crea index.html
tests/          prove automatiche
docs/           piano del gioco e bozze
```

Dopo una modifica: `python3 tools/build.py` (serve Python con Pillow).

## Prove

Servono Node e Playwright.

- `node tests/percorso.mjs` controlla che uscite e oggetti di ogni livello siano raggiungibili
- `node tests/partita.mjs` gioca una partita intera, dal caricamento al finale
- `node tests/telefono.mjs` prova i tasti a sfioramento in orizzontale e in verticale

## Crediti

Idea e direzione: Adonis4Uit. Codice, livelli, musica e testi: Claude. Illustrazioni di partenza generate con Higgsfield e riportate sulla griglia di pixel con i nostri script.
Personaggi e versi vengono dalla *Commedia* di Dante Alighieri.
