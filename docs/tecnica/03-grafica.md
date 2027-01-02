# 3. Le tre grafiche (e quando impazziscono)

## Un nome, tre disegni
Ogni fotogramma ha un nome solo, per esempio `dante/corsa0`. La funzione `fonte(nome)` risponde: quale immagine, da che punto, quanti punti veri per ogni punto logico.

| Grafica | Punti veri | Da dove arriva |
|---|---|---|
| 8 bit | 1 | `assets/`. Fanno eccezione le facce, al doppio per essere leggibili |
| 16 bit | 2 | `assets/hd/`, con luci e ombre prese dal 2.5D (`assets/luci16/2x`, `tools/arte/sedici31.py`). Se il disegno grande manca si accende quello piccolo |
| 16 bit da cartuccia | 1 | il disegno a 8 bit con quindici colori (`assets/luci16`); sfondi a pixel grandi col retino |
| 16 bit (Filtro 2x) | 2 | com'era fino alla 0.1.30: disegno raddoppiato e luce automatica |
| Super 2.5D | 4 | `assets/super/`. Se manca, si ingrandisce quello a 16 bit |

`fonte` ricorda tutto quello che ha già calcolato. Se cambiano vestiti o pacchetti si chiama `setAtlas` e si ricomincia.

**Come si raddoppia un disegno.** `smussa()` guarda i quattro vicini di ogni punto: se due vicini attorno a un angolo sono uguali, quell'angolo prende il loro colore. Poi `ombreggia()` schiarisce i punti sotto un contorno in alto a sinistra e scurisce quelli sopra un contorno in basso a destra.

## Super 2.5D (`supera.js`)
Fogli `.webp` e un indice (`super.json`): nome → foglio, x, y, larghezza, altezza, margini. In più:
- **terreno** con la faccia di sopra e il muro che si scurisce scendendo;
- **ombre** morbide sotto ai personaggi e dei muri sullo sfondo;
- **luci** calde, aloni, raggi;
- **primo piano**: sagome sfocate che passano davanti;
- **colpi** dei boss disegnati come oggetti veri (tabella `COLPI`);
- **acqua** con onde uguali per disegno, pesci e spruzzi (`cura.js`).

Se per qualche secondo si resta sotto i 40 fotogrammi, passa da sola alla versione leggera (`Z = 3`) e lo dice.

### Nitidezza (0.1.22)
Ogni voce di `super.json` è `[foglio, x, y, larghezza, altezza, margine sinistro, margine sopra, punti per punto logico]`; l'ultimo numero manca quando vale 4.
- **Fogli pigri**: quelli dal 12 in su (titolo, sigla, primi piani, illustrazioni, eroi a 8 punti) si aprono solo quando servono. `apparecchia([nomi])` li prepara prima; finché non sono pronti si vede il disegno a 16 bit.
- **Schermi grandi**: `fit()` in `main.js` misura quanti punti veri ha lo schermo e sceglie `Z` 4, 6 o 8 (`mettiFine`). Se il computer non ce la fa, `misura16` torna a 4 e poi a 3.
- **Eroi doppi**: le voci `otto/<eroe>/<posa>` hanno il doppio dei punti e ricordano da quale disegno vengono (foglio, x, y). `spr` le usa con `Z` alto o dentro `nitidi(1)`, e solo se l'eroe non ha vestiti addosso.
- **Scritte**: il carattere e le scritte grandi si preparano già alla misura giusta, senza sfumature.

### Fogli sempre aperti (0.1.24)
I primi dodici fogli diventano `ImageBitmap` appena caricati. Come immagini normali il browser li chiudeva per risparmiare memoria e li riapriva mentre si correva: uno scatto da 150 millesimi. Sui telefoni con meno di 3 GB si fa come prima.

## Il tuo eroe (`eroe.js`, 0.1.24)
`new Manichino(corpo, abito)` sa disegnare qualunque posa: `posa(nome)` mette, in quest'ordine, coda, collo, corpo, parti del cappello che stanno dietro, testa, viso, cappello, mani davanti. Costa uno o due millesimi.
- `fonte(nome)` in `core.js` chiede prima a `mettiEroe(...)`: se l'eroe è su misura risponde il manichino, altrimenti si va avanti come sempre.
- Le pose si preparano una alla volta fra un fotogramma e l'altro (`preparaPose`).
- 16 e 8 bit: il disegno si riduce prendendo il colore più presente in ogni quadretto, con quattro toni per zona e il contorno nero.
- Se `personaggio.js` manca, si torna al modo di prima.

## Vestiti, varianti, pacchetti (`pacchi.js`)
Niente si cancella: ogni cosa sostituita resta e si può rimettere. Un vestito può cambiare testa, cappello, viso e colori. Se il cambio di colore è regolare, il motore ricolora anche i disegni grandi.

## Le epoche (`epoche.js`)
Dalla 0.1.19 pezzi diversi della stessa scena possono stare in grafiche diverse.
```js
conEpoca(8, () => { ... })   // quello che si disegna qui dentro è a 8 bit
```
`gm.ep` tiene lo stato: `tutto` (tutta la scena), `eroi` (un personaggio, a tempo), `lama` (due epoche tagliate da una riga), `celle` (muri che esistono in una sola epoca), `filtro` (la lente). Dentro `conEpoca` non si cambia mai `Z`.

## La lente (`lente.js`)
Un programma per la scheda grafica che ridisegna la scena finita: quattro verdi, matita, colori rubati, linee luminose, lettere d'ambra, quadrettoni, tubo catodico. Si chiede con `passata({ tipo, forza, a })`. Dove WebGL non c'è, restano dei veli colorati.

## Come si aggiunge un disegno
1. PNG in `assets/<gruppo>/<nome>.png`, alla misura logica.
2. Se c'è, la versione doppia esatta in `assets/hd/<gruppo>/<nome>.png` (il costruttore si ferma se la misura è sbagliata).
3. Se c'è, la versione 2.5D nel foglio super, poi `python3 tools/super.py`.
4. `bash tools/prove/controlla.sh`, poi **guardare** le foto nelle tre grafiche.

I nomi sbagliati non fanno quadratini viola: finiscono in `mancanti`, che le prove leggono.
