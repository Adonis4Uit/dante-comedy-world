# Dante Comedy World su un sito Node.js

Indirizzo: **https://adonisgagliardi.com/dantecomedyworld/** (va bene anche `/DanteComedyWorld`).

## Com'è fatto

Accanto al `server.js` del sito c'è la cartella `dantecomedyworld/`:

| Cosa | A cosa serve |
| --- | --- |
| `dante.js` | il modulo che serve il gioco e tiene i salvataggi (è `sito/dante.js` di questo repository) |
| `gioco/` | i file del gioco: il contenuto di `Dante-Comedy-World-…-web.zip` della Release |
| `salvataggi/` | una partita per file, con il codice come nome. Gli aggiornamenti non la toccano |

Nel `server.js` del sito ci sono solo due righe in più: una carica il modulo (se manca o ha un errore, il resto del sito
va avanti lo stesso), l'altra gli passa le richieste di `/dantecomedyworld`.

## Aggiornare il gioco

1. Scarica `Dante-Comedy-World-…-web.zip` dalla [Release](https://github.com/Adonis4Uit/dante-comedy-world/releases)
2. Estrai i file in `dantecomedyworld/gioco/`, sopra ai vecchi. Non serve riavviare
3. Solo se è cambiato `dante.js`: sostituiscilo e tocca `tmp/restart.txt`

## Salvataggi

Niente account: al primo progresso il gioco crea un codice di 8 caratteri (menu del titolo › Salvataggio). Con quel codice,
o con il link che si copia da lì, si riprende da un altro telefono o computer. Se due dispositivi hanno progressi diversi
si uniscono e resta sempre il più alto. Sul server ci sono solo progressi di gioco: nessun nome, email o indirizzo.

Limiti: 32 KB per partita, 20.000 partite, freno alle richieste ripetute.

Prova: `node tests/sito.mjs`.
