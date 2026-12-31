# 8. L'audio

Niente file sonori: tutta la musica e tutti gli effetti nascono dal codice (`audio.js`), come su una console a 8 bit.

## Quattro canali
| Canale | Suono |
|---|---|
| `p1` | onda quadra: la melodia |
| `p2` | onda quadra: gli accordi, sgranati nota per nota |
| `tr` | onda triangolare: il basso |
| `no` | rumore: la batteria |

Altri due canali sono solo per gli effetti. L'orologio scatta 60 volte al secondo.

## La coda (0.1.23)
Le note si scrivono in anticipo sull'orologio dell'audio, un quarto di secondo prima (`ANTICIPO23`): se il telefono si inceppa mentre apre una copertina, la musica non se ne accorge. In cambio, chi ferma o cambia brano **deve sempre** svuotare la coda:
- `silence()` cancella tutto quello che è già programmato (volume, frequenza, velocità) e abbassa i canali. `play()` la chiama da sola;
- ogni nota si chiude da sé: `coda23` programma la fine insieme all'inizio, quindi un blocco lungo dà silenzio e mai una nota tenuta (era il «tiiiii» della 0.1.22);
- `tempo()` tiene conto della coda quando rallenta o accelera.

`node tests/musica.mjs` misura il volume vero dopo una fermata e durante un blocco.

## Come si scrive un brano
```js
S.selva = {
  t: 7,                                   // scatti per ogni sedicesimo: più basso è, più corre
  d1: .25, d2: .125,                      // timbro delle due onde quadre
  p1: line('A4/4 C5/2 E5/2 | D5/8'),      // nota / durata in sedicesimi; il punto è una pausa
  p2: arp('Am F E Am', 16, '0121', 4),    // accordi, sedicesimi per battuta, disegno, ottava
  tr: arp('Am F E Am', 16, '0-0-2-0-', 2),
  no: drums('k..hs..hk.khs.hh', 8),       // k cassa, s rullante, h piatto
};
```
Regole: ogni battuta somma 16 (o 12); tutti i canali devono durare uguale.

## Trucchi
- `play(nome)` cambia musica; se è già quella non ricomincia.
- **Versione punk**: quando guida Beatrice la stessa melodia prende chitarra ritmica e batteria.
- **Remix**: batteria da discoteca su qualunque brano.
- `nota(k)`: una nota di chitarra sempre intonata con l'accordo che sta suonando.
- `sfx(nome)`: effetti fatti di scivolate di frequenza e rumore.
- L'**orchestra** entra strumento per strumento mentre si va avanti nel livello. `orchestra('preludio')` è la versione piccola: suona sulla cartolina della tappa, poi nel livello entra il resto.
- **Passaggi**: `capitolo` sulle copertine, `sipario` fra le tappe, `attesa` prima dei boss. Nessuna schermata deve restare muta.

Il gioco in 3D usa lo stesso file.

## Regola
Solo musica originale. L'unica citazione è il *Dies irae* medievale nel tema dei boss, che è di tutti da sette secoli.
