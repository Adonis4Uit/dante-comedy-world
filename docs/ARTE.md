# Come si fanno i disegni

Le illustrazioni di partenza si generano con **Higgsfield** (connettore MCP di Claude, collegato all'account di Adonis) e poi diventano sprite con i nostri script. Le immagini originali restano nel suo account: non si cancellano mai.

## Regole di generazione
- Modello `gpt_image_2_6`, `resolution: "2k"`, `quality: "medium"` e sempre **`use_unlim: true`**: così è gratis (piano illimitato). Senza `use_unlim` si spendono crediti: non farlo mai senza il sì di Adonis. I video costano sempre crediti.
- Al massimo **due generazioni insieme** in tutto l'account; la terza viene rifiutata. Ogni foglio impiega uno o due minuti.
- Si usa `generate_image_batch` con due richieste, poi `jobs_wait`. Le richieste lunghe si scrivono in un file nella sandbox di Higgsfield e si richiamano con `{"ref": "sandbox:~/s25/req.json#/p0"}`.
- Faccia di Dante e Virgilio: scrivere «plain smooth chin and upper lip like a child». La parola «clean-shaven» fa venire il pizzetto. **Ingrandire e controllare ogni faccia**; se c'è un'ombra di barba, un secondo passaggio con `use_case: "edit"` e il lavoro precedente come riferimento.
- Chiedere «Transparent background. No text, no grid lines, no shadows on the ground». Il risultato arriva con la trasparenza vera.
- Niente personaggi, marchi o premi riconoscibili, neanche per caso: se capita (una statuetta, un logo), si corregge.

## Riferimenti già pronti (id nell'account di Adonis)
| Cosa | Id | Uso |
|---|---|---|
| Eroi, disegno di partenza | `0e6f2c33-ba76-4740-a42f-171dc9dd6b37` | `image_references` |
| Stile delle illustrazioni | `74f0d2cb-0065-4c7e-a7d5-dc02b833ab28` | `image_references` |
| **Super grafica, Dante** (stile di tutto il 2.5D) | `b793d302-198f-4fbb-b77c-31a96f145546` | secondo riferimento |
| Super grafica, Beatrice | `3683821b-21c3-41a7-8200-75da8f2add69` | secondo riferimento per lei |
| Super grafica, Virgilio | `e2112d2a-aebd-484f-9cb7-525f99b01197` | secondo riferimento per lui |

## Sprite a 8 e 16 bit
Foglio generato → taglio e riduzione sulla griglia nella sandbox → PNG in `assets/hd/<cartella>/<nome>.png` (il doppio esatto della versione a 8 bit) → `python3 tools/otto.py` rifà gli 8 bit partendo dai 16.

## Super grafica 2.5D (0.1.16)
1. `python3 tools/arte/fogli.py cartella` crea i **fogli di riferimento**: gli sprite a 16 bit in griglia, uno per casella. Stanno nel ramo `arte` (`fogli/`), con `fogli.json`, `fogli2.json`, `fogli3.json` che dicono cosa c'è in ogni casella. I terreni li fa `tools/arte/fogli_terra.py`.
2. Ogni foglio si importa con `media_import_url` (indirizzo raw di GitHub) e si genera con due riferimenti: il foglio dà posizione e posa, il foglio di Dante in 2.5D dà lo stile. Testi: `richieste.py`, `media.py`, `coppie.py`; quelli scritti a mano (terreni, effetti, piattaforme) in `richieste_a_mano.json`. Tutto in `tools/arte/sandbox/`.
3. Nella sandbox, in `~/s25`: `ritaglia.py nome…` taglia da solo le caselle, le allinea allo sprite di partenza (stessa base, stesso centro) e scrive `s4/` e `s4/meta.json`; `v.py` mostra i fogli.
4. Gli **oggetti senza sprite** (nel gioco sono rettangoli disegnati dal codice) si chiedono a parole e si tagliano con `cose.py`, che dà a ognuno la sua misura.
5. `Q=80 python3 impacca.py` chiude tutto in `pacco/s0…s5.webp` + `super.json`. Aggiungere le cose nuove in fondo (gruppo `manca`): così cambia solo l'ultimo foglio e si spedisce solo quello.
6. Qui: `assets/super/`, poi `python3 tools/super.py`. Guardare con `node tools/prove/super.mjs`, `node tools/prove/visita.mjs 32 0 9 4`, `node tools/prove/super2.mjs boss|menu|extra`, `node tools/prove/super3.mjs` (vestiti), `node tools/prove/schermi.mjs gioco 32` (tablet e computer).

Attenzione alle somiglianze: due teste del vecchio negozio dei vestiti (il diavolo scuro, il teschio col cappello di paglia) ricordavano personaggi altrui e sono state cambiate, anche a 8 bit.

## Disegni della 0.1.17
Richieste e tagli in `tools/arte/sandbox/`: `viaggi.py` (nuotate, oggetti, fondali) e `viaggi_taglia.py`; `skin17.py` e `cop17.py` (copertine: prima la 16:9, poi i due tagli partendo da quella); `pad17.py` (fondali dei pad); `cart17.py` (cartoline col centro vuoto). Qui: `python3 tools/arte/viaggi.py cartella 6` fa in un colpo le tre grafiche e il foglio `s6` della super. Le copertine nuove hanno anche il taglio normale in `assets/copertine/<id>_n.webp` (nella lista `SKIN` sono segnate `x: 1`), così la pagina non cresce.
**Nelle cartoline e nelle cornici niente persone**: il generatore aggiunge volentieri un Virgilio con la barba.

## Disegni della 0.1.18
Pose di chi mira (in su, in diagonale, in giù, naso al cielo) per Dante, Virgilio, Beatrice e Gemma. In `tools/arte/sandbox/`: `mira18.py` e `gem18.py` (richieste 2.5D), `mira18_taglia.py` (taglio a 4 punti con l'ancora sul busto). **Per i 16 bit il metodo migliore trovato finora**: si dà al generatore un foglio dei nostri sprite a 16 bit ingranditi (`stile16_*.png` nel ramo `arte`) più il foglio 2.5D, e gli si chiede di ridisegnare le stesse pose in quello stile; poi `px18_taglia.py` riduce ai pixel veri votando il colore (il contorno nero pesa un po' di più). Lo stesso per i ritratti: `virg18.py`, `rit16.py`, `virg18_taglia.py`, `rit18_taglia.py`, `pr18_taglia.py`. Qui: `python3 tools/arte/mira18.py cartella 7`.
**Ritratti**: il naso deve essere lo stesso in tutte le espressioni. Rifare un volto alla volta lo cambia: si mandano tutti insieme in griglia, dicendo quale fa da modello.
**Abiti e tinte**: `ricolora()` in `pacchi.js` vale anche per la super grafica (`ZONE4`, `tingi`): si trova la zona che somiglia al colore di partenza e la si tinge. Foto di controllo: `node tools/prove/tinte.mjs`.

## Disegni della 0.1.19
In `tools/arte/sandbox/`: `epoche19.py` (richieste: prima il foglio in 2.5D, poi lo stesso foglio rifatto in pixel dando come stile i nostri sprite ingranditi), `foglio2d.py` + `ric19.json` (**taglio generico**: una ricetta dice foglio, gemello a pixel, griglia, nome e misura di ogni cella; fa in un colpo 2.5D e 16 bit), `facce19.py` (ritratti ritagliati dalle figure intere). Qui: `python3 tools/arte/epoche19.py cartella` riempie le tre grafiche e il foglio `s8`. Per un disegno nuovo conviene partire da questi. Fotografie: `node tools/prove/ep19.mjs`, `ep19b.mjs`, `ris19.mjs`.

## Disegni della 0.1.22
Dove stanno i pezzi, in `tools/arte/sandbox/` (da lanciare in `~/s25` nella sandbox) e in `tools/arte/` (qui):
| Cosa | Richieste | Taglio | Qui |
|---|---|---|---|
| Virgilio col naso dei ritratti (2.5D) | `reqO.json` | `virgN_taglia.py` | `virgn.py` (fogli s9 naso gigante, s10 naso nuovo; il vecchio è `vprima/`) |
| Naso a 16 e 8 bit | nessuna: ritocco al pixel | | `naso16.py` (vecchi in `assets/hd/vprima`, `assets/vprima`) |
| Gargoyle, nuoto a 16 bit | `reqP.json` | `ric22.json` con `foglio2d.py`, `nuopx.py` | `nuovi22.py` (foglio s11) |
| Schermata iniziale | `reqT.json` | `tit22.py` | `titolo22.py` |
| Illustrazioni nitide (speciali, combo, caricamento) | `reqSP.json` | `ilp.py` (1280×720) | `titolo22.py` |
| Sigla, primi piani, correzioni | `reqSI.json` | `si22.py`, `tg22.py` | `titolo22.py` |
| **Eroi a 8 punti** (gigante, schermi grandi) | nessuna: dai fogli grezzi di prima | `otto.py` ritrova da solo ogni posa, `otto2.py` chiude il foglio | `titolo22.py` (nomi `otto/…`) |
| Cabinati del computer | `reqPC.json` | `pcv.py` | `museo/pc-<id>.webp`, poi `sale.py` misura il buco nero per lo schermo |

Ordine per rifare `super.json` partendo da quello di git: `naso16.py`, `virgn.py`, `nuovi22.py`, `titolo22.py`, poi `python3 tools/super.py`.
Nel super foglio ogni voce può avere un ottavo numero: i punti per punto logico (4 se manca). I fogli dal 12 in su sono **pigri**: si aprono solo quando servono; `apparecchia([nomi])` li prepara in anticipo, intanto si vede il disegno a 16 bit.
**Attenzione**: il generatore aggiunge barbe corte, baffi e cicatrici quando «nitido» diventa «realistico». Ingrandire ogni viso prima di accettarlo; per togliere un particolare basta una richiesta di modifica («Keep this picture exactly as it is… change only one thing»). Il filtro di sicurezza blocca i paragoni con i bambini accanto a Beatrice: scrivere «smooth face without beard».

## Disegni della 0.1.23
Richieste in `tools/arte/sandbox/req23.json` (fogli `a23`, `b23` in 2.5D e i gemelli `_px` in pixel), taglio con `foglio2d.py` e le ricette `ric23.json` e `ric23c.json`, qui `python3 tools/arte/nuovi23.py`. Fogli del gioco: s31 (statua, gabbiano, Mimo, giudici, oggetti di scena) e s32 (prodotti delle pubblicità).
- Prodotti di Tele Dite: job Higgsfield `59f2c8a0-03e6-4042-b78d-bcf990e0e8ae` (2.5D) e `fd73c1d5-9469-4259-bc87-7d349c9c35f3` (pixel). Nomi `spot/*`.
- **La statua che bara è `nemici/bara0-3`**. `nemici/statua0-1` è l'angelo di pietra di prima e resta com'era: prima di dare un nome a un disegno nuovo, controllare che non esista già in `assets/`.
- Colonne, sipario, tele della gara e del giornale sono disegnati dal codice.

## Il personaggio su misura (0.1.24)
Provare tutte le combinazioni disegnate una per una vorrebbe dire milioni di immagini. Invece ci sono **pezzi che combaciano**: corpi senza testa in ogni posa, teste con tre facce, cappelli, cose sul viso, coda di Beatrice.
- **Colori chiave**: nei fogli generati la pelle è blu, la veste verde, le scarpe magenta, i capelli magenta, e al posto della testa c'è una **palla ciano**. Da lì il programma ricava una base grigia (127 = luce media) e una mappa delle zone; i colori veri li mette il gioco. Per questo cambiare la pelle non tocca la veste.
- **Misura**: 1 = raggio della palla, origine = centro della palla. Teste, cappelli e visi sono misurati così, quindi seguono da soli grandezza, inclinazione e verso di ogni posa.
- **Fogli e richieste**: ramo `arte`, cartella `eroe24/` (riferimenti) ed `eroe24/generati/` (fogli). Generazioni illimitate, due alla volta.
- **Per rifarli**: `git worktree add /tmp/arte arte`, poi con i fogli in una cartella: `corpi24.py`, `teste24.py`, `eroe24.py` (tutti in `tools/arte/`, argomenti: cartella dei fogli, cartella d'uscita), infine `python3 tools/eroe.py`.
- In `eroe24.py`: `ANC` = dove sono occhi, naso e bocca di ogni testa; `PROF` = quanto scende il cappello su quella testa; `CAP` = i due estremi dell'apertura di ogni cappello e il buio dentro, che si disegna dietro la testa.
- Le quattro pose di Virgilio che nuota e quella svenuta il generatore le ha rifiutate: sono montate dal codice partendo dai disegni di sempre.

## Cornice, pad e copertine
- Fondali dei pad: 4:3, centro liscio e vuoto, decorazioni solo sui bordi → `tools/arte/sandbox/pannelli.py` → `assets/pelle/pan_<tema>.webp`.
- Copertine: ognuna ha tre tagli. Larga (21:9) e alta (3:2): `copertine2.py` dà le richieste partendo dalla 16:9, i file vanno in `assets/copertine/<id>_w.webp` e `<id>_t.webp`, poi `python3 tools/copertine.py`. Le colonne laterali del computer sono `lato_dante_s` e `lato_virgilio_s`.
- Copertine 16:9 con il titolo e i tre eroi → `copertine.py` → `sk_<id>.webp`, più una riga in `SKIN` (`src/pelle.js`).
- Icone: foglio 4×3 trasparente → `icone.py` → `ic_<nome>.webp`.

## Portare i file dalla sandbox alla repo
La shell di Claude non raggiunge il deposito delle immagini di Higgsfield; la sandbox sì. Nella sandbox `python3 spedisci.py /tmp/f1.png file…` chiude i file in un PNG (massimo 512 KB) da restituire con `image_paths`; qui, in una chiamata successiva, `bash tools/arte/ricevi.sh cartella` li rimette com'erano.

## Virgilio nelle copertine (0.1.25)
Il naso di Virgilio è uno solo: quello di `ritratti/virgilio*`, lungo, carnoso, un po' cadente, con la punta tonda. Per correggere 58 illustrazioni senza toccare il resto:
1. `python3 tools/arte/virgilio25.py` ritaglia le teste (le posizioni sono in `T`, `W`, `N`, `K`, `H`) e le mette in griglie 3×3 da 2048 punti;
2. al generatore si manda la griglia più quattro ritratti come riferimento, chiedendo di cambiare **solo il naso** (le griglie e il riferimento sono nel ramo `arte`, cartella `virgilio25/`);
3. `virgilio25_incolla.py CARTELLA_PRIMA CARTELLA_CELLE foto.jpg` riallinea ogni testa al suo posto coi punti in comune (SIFT), prende le luci di quella copertina e incolla solo la zona cambiata. La stessa testa finisce da sola nei tagli largo e alto. Serve `opencv-python-headless`.
Gli originali sono nel ramo `arte`, `virgilio25/prima/`. Sigla, insegna e colonna a pixel: `naso25.py`. Barba, mani e braccia: `correggi25.py` (`griglie`, poi `incolla`): per ogni quadro c'è la zona che può cambiare (`DOVE`), il resto resta identico; gli originali sono in `virgilio25/prima2/`. **In ogni illustrazione nuova si contano le mani**: chi sbadiglia, tiene una lanterna e una pergamena ne ha facilmente tre. I quadri speciali a 8 bit della comitiva e della lezione sono disegni diversi da quelli a 16 bit: si correggono a parte. **Una copertina nuova si controlla subito: se il naso è sbagliato si passa da qui.**

## La coda di Beatrice (0.1.25)
Si muove quella del disegno, riga per riga (`src/coda.js`): un filo di sette nodi con peso e aria dice di quanto spostare ogni riga, il corpo resta fermo. `python3 tools/arte/coda_bea.py foto.png` trova da solo dove finisce la coda e comincia lei in ogni posa a 8 bit, 16 bit e 2.5D, e scrive la tabella in `/tmp/coda.js` da mettere in `CODA25`. **Si rilancia quando si cambia o si aggiunge una posa di Beatrice.** Foto: `node tools/prove/coda25.mjs`.
