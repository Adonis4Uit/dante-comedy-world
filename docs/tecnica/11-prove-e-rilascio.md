# 11. Prove e rilascio

## Prima di tutto
```
bash tools/prove/controlla.sh     # costruisce e controlla la sintassi: deve finire con «sintassi ok»
```

## Prove automatiche
Ogni prova apre il gioco vero in un browser senza finestra e ci gioca. Servono Node e Playwright.

| Prova | Cosa controlla |
|---|---|
| `percorso` | ogni uscita e ogni oggetto si possono raggiungere, in tutti i livelli |
| `partita` | una partita intera, dalla sigla al finale |
| `capi`, `nemesi` | i boss si battono, ognuno col suo trucco |
| `tappe`, `luoghi`, `viaggi`, `epoche` | tappe, regole dei luoghi, nuoto, volo, binari, cambi di epoca |
| `armi`, `folla`, `amici`, `segreti`, `carattere`, `bonus`, `meccaniche`, `consigli` | tutto il resto del contenuto |
| `telefono`, `luci`, `uscite` | comandi che non coprono, luci al loro posto, in tutte le misure |
| `trovate` | le novità della 0.1.23: statua, gabbiano, metronomo, virgola, meteo, fantasma, Gran Mimo, gara di svenimenti, pubblicità, sipario |
| `eroe` | il tuo eroe: tutte le pose nelle tre grafiche, colori che non si mescolano, occhi scoperti sotto ogni cappello, nessun blocco, pausa con «Torna alla schermata iniziale» |
| `musica` | la musica si ferma davvero, non lascia note tenute, regge un blocco del gioco |
| `super`, `pose` | super grafica |
| `laboratorio` | creatore, voci, negozio, museo |
| `sito` | server, salvataggi, pubblicazione |
| `coda` | la coda di Beatrice: una sola, attaccata, della lunghezza giusta, nelle tre grafiche |
| `tre` | il gioco in 3D, con un pilota che fa i salti |
| `telefono3d` | il 3D su telefoni deboli: `node tests/telefono3d.mjs museo/tre.html` (`DURA=1` precisione bassa, `GUASTO=1` scheda che si arrende) |

```
node tests/telefono.mjs
node tests/percorso.mjs 4      # solo un cerchio
```
Lanciarne due o tre insieme, non di più: con il computer carico alcune falliscono per lentezza. Una prova rossa si rilancia da sola prima di crederle.

`tests/appoggi.mjs` (0.1.22) costruisce tutte le tappe e controlla che arredi, persone e panni stesi abbiano terra sotto. `tests/percorso.mjs` è lento: si lancia a pezzi (`node tests/percorso.mjs 0 1 2`).

## Le foto
Le prove dicono se funziona, non se è bello. `tools/prove/` ha gli script per fotografare tutto (elenco in `LEGGIMI.md`). **Le foto si guardano sempre.**

## Rilascio
1. Versione, sempre +0.0.1, in `src/core.js`, `desktop/package.json` e nella presentazione. Sezione nuova in `CHANGELOG.md`, README, questi documenti.
2. Museo: la versione che si lascia va in `tools/museo.py`, `src/laboratorio.js`, `desktop/main.js`, `tests/laboratorio.mjs`. Poi `python3 tools/museo.py`.
3. Se sono cambiati i disegni: `python3 tools/super.py && python3 tools/copertine.py`.
4. `python3 tools/build.py && python3 tools/tre.py`.
5. Tutte le prove.
6. Foto e pagine: `node tools/foto.mjs /tmp/foto && node tools/foto3d.mjs /tmp/foto && python3 tools/pagine.py /tmp/foto`.
7. `git push origin HEAD:main`. Una ventina di minuti e la Release ha 11 file.
8. Sito: copia di riserva della cartella, poi il contenuto dello zip web sopra ai vecchi file.

## Quando qualcosa va storto
| Succede | Di solito è |
|---|---|
| pagina nera | un nome doppio: guardare gli avvisi di `build.py` |
| disegno che manca | nome sbagliato: `DCW.mancanti` in prova |
| pagina che nell'app dà errore ma sul sito no | file non aggiunto a `MainActivity.java` o a `PAGINE` |
| luci spostate sul telefono | fascia in alto sottratta due volte |
| compilazione ferma | un lavoro annullato da GitHub: si rilancia quello solo |
