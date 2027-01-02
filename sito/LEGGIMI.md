# Dante Comedy World su un sito Node.js

Indirizzo: **https://adonisgagliardi.com/dantecomedyworld/** (va bene anche `/DanteComedyWorld`).

## Com'è fatto

Accanto al `server.js` del sito c'è la cartella `dantecomedyworld/`:

| Cosa | A cosa serve |
| --- | --- |
| `dante.js` | il modulo che serve il gioco e tiene i salvataggi (è `sito/dante.js` di questo repository) |
| `gioco/` | i file del gioco: il contenuto di `Dante-Comedy-World-…-web.zip` della Release |
| `salvataggi/` | una partita per file, con il codice come nome. Gli aggiornamenti non la toccano |
| `pacchetti/` | mod e DLC pubblicati per tutti, con ogni versione. Gli aggiornamenti non la toccano |
| `regia.js`, `regia-avvisi.js` | la dashboard del sito, facoltativa: vedi [docs/tecnica/12-sito-e-regia.md](../docs/tecnica/12-sito-e-regia.md) |
| `regia/` | quello che si cambia dalla dashboard. Gli aggiornamenti non la toccano |
| `password-gestore.txt` | la scrivi tu, una riga di almeno 10 caratteri: accende la pubblicazione. Senza, resta spenta |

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

Le app per telefono e computer usano gli stessi salvataggi: si collegano solo a `…/dantecomedyworld/api/`.

## Pagine

| Indirizzo | Cosa c'è |
| --- | --- |
| `/dantecomedyworld/`, `/en` | la home a fumetti |
| `/game`, `/game?demo` | il gioco, la demo |
| `/presentazione.html`, `/presentation` | il catalogo nelle quattro grafiche, col trailer |
| `/libretto.html`, `/booklet` | libretto da sfogliare, e due PDF |
| `/manual`, `/manual-en` | manuale e guida strategica |
| `/regia` | la dashboard |
| `/dantecomedyworld/gestore.html` | gestore degli asset e dei pacchetti: cambia solo il dispositivo di chi lo apre |

## Pubblicare un pacchetto per tutti

1. In hPanel › File Manager crea `dantecomedyworld/password-gestore.txt` con dentro la tua password (non passa da nessun'altra parte)
2. Apri `gestore.html`, scheda **Sito**, ed entra
3. Pubblica: chi apre il gioco lo riceve da solo. Puoi spegnerlo o tornare a una versione precedente; niente viene cancellato

Limiti: 32 KB per partita, 20.000 partite, 60 pacchetti da 12 MB, freno alle richieste ripetute e ai tentativi di password.

Prova: `node tests/sito.mjs`.
