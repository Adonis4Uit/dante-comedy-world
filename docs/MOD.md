# Mod, DLC e aspetti

## Dentro il gioco: l'officina

Si apre nel titolo o in pausa con una combinazione segreta di nove mosse. L'indizio è nel [libretto](https://adonisgagliardi.com/dantecomedyworld/libretto.html). Da lì:

- **Trucchi**: cuori infiniti, invulnerabile, volo, velocità, gravità, testoni. Coi trucchi accesi record e trofei non valgono
- **Salta a un livello**: dall'inizio, dall'ultimo graffito, dalla fine o dal boss
- **Aspetti e armi**: ogni cosa con le sue versioni, compresa quella originale
- **Effetti grafici**, **Pacchetti**, **Cronologia** (torna indietro, rifai, tutto originale), **Musica**

Chi non usa l'officina trova i pacchetti anche sulla mappa: D, poi «Pacchetti: mod e DLC».

## Fuori dal gioco: il gestore

`gestore.html` (anche su https://adonisgagliardi.com/dantecomedyworld/gestore.html). Legge e scrive l'archivio dello stesso dispositivo:
le modifiche si vedono subito nel gioco, e solo lì.

- **Asset**: scegli una cosa, carica una o più immagini (diventano sprite a 8 bit), disegna, cambia i colori, scarica il foglio con tutte le pose
- **Pacchetti**: metti insieme aspetti, regole, battute e livelli e scarica un file `.dcw`
- **Cronologia**: ogni cambio, uno per uno. Le versioni non si cancellano mai
- **Sito**: pubblica un pacchetto per tutti ([come si accende](../sito/LEGGIMI.md))

## Il file .dcw

È testo JSON, solo dati: il gioco controlla ogni campo e scarta quello che non conosce. Esempi in [`dlc/`](../dlc).

| Campo | Contenuto |
| --- | --- |
| `formato`, `v` | sempre `"dcw-pacchetto"` e `1` |
| `id`, `nome`, `autore`, `dice` | codice (lettere, numeri, trattini), nome, autore, una riga di descrizione |
| `tipo` | `mod` (cambia il gioco) o `dlc` (aggiunge contenuti) |
| `img` | nome del fotogramma → PNG in base64, per esempio `"nemici/tronco0"` |
| `ancore` | punto d'appoggio dei piedi, in pixel, se diverso dal centro |
| `colori` | `["nemici/rana", "#00a800", "#0078f8"]`: gruppo, colore vecchio, colore nuovo |
| `varia` | versioni già presenti, per esempio `{"moneta": "cantuccio"}` |
| `valori` | `corsa`, `salto`, `gravita`, `velocita`, `nemici` (1 = normale), `vite`, `testa`, `neve`, `buio` |
| `effetto` | `bn`, `seppia`, `tascabile`, `notte`, `viola`, `negativo`, `mosaico`, `specchio`, `capovolto` |
| `voci`, `svenimenti` | battute per personaggio e frasi quando si sviene |
| `brani` | musica a quattro canali: `p1`, `p2`, `tr` con note tipo `C5/2`, `no` con `k h s .` |
| `livelli` | mappe di 12 righe; il significato delle lettere è in cima a `src/levels.js` |
