# 10. Le app e il server

## Android
Una sola schermata (`MainActivity.java`) con un WebView a tutto schermo. Nessuna libreria.
- Le pagine arrivano da un indirizzo interno (`appassets.androidplatform.net`): serve per avere salvataggi stabili e un'origine sicura.
- Passano solo i file del gioco: `index`, `gestore`, `tre`, `museo-*` e i pacchetti di disegni. **Un file nuovo va aggiunto alla lista**, altrimenti risponde 404.
- Permessi: rete (salvataggi col codice), vibrazione, microfono (solo per «Le tue voci», chiesto al momento).
- Il tasto indietro vale come pausa.
- Android 7 o successivo (`minSdk 24`).
- La versione si legge da `src/core.js`: `0.1.21` diventa il numero 121.
- Finché manca la firma definitiva l'app ha un nome a parte (`.prova`).

## Windows, Linux, Mac
Electron, un file (`desktop/main.js`):
- finestra a tutto schermo, una copia sola aperta alla volta;
- la pagina **non va in rete**: ogni richiesta che non sia un file del gioco viene fermata. Salvataggi, versione e pacchetti passano dal programma, che accetta solo indirizzi di `adonisgagliardi.com/dantecomedyworld/api/`;
- niente finestre nuove, niente Node dentro la pagina, sandbox acceso;
- una pagina nuova va aggiunta a `PAGINE`.

| File | Come nasce |
|---|---|
| `…-Windows-installa.exe` | NSIS, senza permessi di amministratore |
| `…-Windows-portatile.zip` | la cartella così com'è |
| `.AppImage`, `.deb`, `.rpm`, `.tar.gz` | `linux/build-linux.sh` |
| `…-Mac-*.zip` | firma «ad hoc»: al primo avvio il Mac avvisa |

## La compilazione
`.github/workflows/crea-app.yml` parte quando su `main` cambiano `index.html`, `gestore.html`, `android/`, `desktop/`, `linux/`. Sei lavori: prepara la Release, web, Android, computer (Windows e Linux insieme), Mac, e una prova che **apre davvero** l'app su Linux e la fotografa.

La Release è completa con 11 file, compresa `prova-linux.png`.

## La versione web
`tools/pacchetto_web.py` aggiunge manifest, icone e un *service worker*: dal browser si può installare e giocare senza rete. Prima prova la rete, poi la copia salvata: gli aggiornamenti arrivano da soli.

## Il modulo per il sito (`sito/dante.js`)
Un file Node.js senza librerie. Serve il gioco e tiene i salvataggi.

| Indirizzo | Cosa fa |
|---|---|
| `GET api/versione` | versione pubblicata |
| `GET api/stato` | c'è il server dei salvataggi? |
| `POST api/nuovo` | crea un codice |
| `POST api/salva`, `api/carica` | salva, carica |
| `GET api/pacchetti`, `api/pacchetto/…` | mod pubblicate |
| `POST api/gestore/…` | pubblicazione, solo con password |

**Protezioni**
- Richieste accettate solo dallo stesso sito o dalle app, con un'intestazione apposta.
- Freno per indirizzo: codici nuovi, ricerche a vuoto, tentativi di password.
- 32 KB per partita, 20.000 partite, 60 pacchetti da 12 MB.
- Si scrive in un file a parte e poi si rinomina: una partita non resta mai a metà.
- La pagina può caricare solo sé stessa (*Content Security Policy*).
- La pubblicazione è spenta finché il proprietario non scrive a mano il file della password sul server.
