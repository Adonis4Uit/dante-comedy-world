# 2. Il motore in 2D

## Lo schermo
Il gioco ragiona sempre in **320×180**, con mattonelle da 16. Quello che cambia è quanti punti veri ci sono dietro ogni punto: `Z` vale 2 (640×360), oppure 4 in super grafica (1280×720), oppure 3 se il telefono fatica. `Z` cambia mentre si gioca: non si copia mai in una costante.

Funzioni di disegno (`core.js`):
| Funzione | Cosa fa |
|---|---|
| `spr(nome, x, y, flip, tinta)` | fotogramma dall'angolo in alto a sinistra |
| `sprFeet(nome, x, y)` | x al centro, y sul terreno |
| `sprBody(nome, x, y)` | come sopra, ma ancorato al busto: le pose larghe non scivolano |
| `sprPart(...)` | un pezzo di fotogramma |
| `text`, `textC`, `bigText`, `wrap` | testo col font a 8×8 |
| `rect(x, y, w, h, colore)` | rettangolo; il colore può essere una lettera della tavolozza `PAL` |
| `panel(...)` | riquadro |

Il font contiene solo i caratteri di `FONT_ORDER`. Il resto non si vede: controllare prima di scrivere un testo.

## I comandi
Tredici tasti logici (`KEYS`): quattro direzioni, `a b c d e f g`, `start`, `borsa`. Tastiera, dita e gamepad finiscono tutti lì. Ogni passo `stepInput()` calcola:
- `pad[k]`: è premuto
- `hit[k]`: è stato premuto adesso
- `rel[k]`: è stato lasciato adesso

Un tocco più corto di un fotogramma resta in coda e vale lo stesso.

## Il mondo (`world.js`)
`new World(def)` legge la mappa: una lista di righe di testo, un carattere per casella. I caratteri che sono terreno restano nella griglia; tutti gli altri diventano `spawns`, cioè «qui nasce qualcosa».

`posa()` appoggia da sola a terra cartelli, alberi e arredi: se la mappa li mette a mezz'aria, scendono.

**Urti.** `move(corpo, dx, dy)` sposta prima in orizzontale e poi in verticale, e lascia scritto `ground`, `hitX`, `head`, `ride` (la piattaforma su cui si sta). Le passerelle fermano solo chi scende. Se la testa prende uno spigolo per meno di 5 punti si scivola di lato invece di sbattere.

## I personaggi (`actors.js`, classe `Player`)
| | Dante | Beatrice | Virgilio |
|---|---|---|---|
| Velocità massima (punti per passo) | 1,5 | 1,85 | 1,35 |
| Salto | 4,4 | 4,4 | 4,4 |
| Salto doppio | no | 3,9 | no |
| In più | striscia, plana col libro | aureola che torna | plana, luce, vede i ponti nascosti |

Due trucchi che rendono il salto «giusto»: si può saltare ancora per qualche passo dopo il bordo (`coyote`), e un salto premuto poco prima di toccare terra parte lo stesso (`buf`).

Chi segue cammina sulle **orme vere** di chi guida (`seguito.js`): non attraversa muri e non resta indietro.

## Nemici e cose
Ogni lettera della mappa ha un costruttore in `MAKE['x']`. Un nemico è `new Enemy(s, {...})` con poche voci:
| Voce | Significato |
|---|---|
| `fr` | nome dei fotogrammi |
| `w`, `h`, `hp` | misura e vita |
| `ai(gm)` | cosa fa a ogni passo |
| `fi()` | quale fotogramma |
| `stomp: false` | non si schiaccia |
| `para()`, `parola` | quando non sente i colpi, e cosa dice |

Personaggi e oggetti da usare sono `new Tipo(s, {...})` con `raggio`, `usa(gm)` e `fatto()`.

## I boss
Classi in `bosses.js`, `capi.js`, `capi2.js`, `nemesi.js`, registrate in `BOSSES`. Ognuno ha un'idea sola: campane, coda che si annoda, balletto da imitare. `consigli.js` spiega come si battono, in due gradini.

## La partita (`Play` in `scenes.js`)
| Nome | Cos'è |
|---|---|
| `gm` | la partita in corso |
| `gm.p` | chi guida |
| `gm.p.partner` | chi segue |
| `gm.wd` | il mondo |
| `gm.def` | la definizione del livello |
| `gm.boss` | il boss, se c'è |
| `gm.ep` | lo stato delle epoche |

Un passo di partita, in ordine: dialoghi e schede che fermano tutto, personaggio, mondo, nemici, colpi, boss, regole speciali del luogo, telecamera.
`draw9()` disegna in quest'ordine: sfondo, arredi, terreno, nemici, boss, eroi, primo piano, luci, scritte, barra.

## Caso
`rnd()` è un generatore con seme: a parità di mosse succedono le stesse cose. Serve alle prove.
