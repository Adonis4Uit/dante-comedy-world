# 9. Dati, salvataggi, pacchetti

## Dove stanno le cose
Tutto resta sul dispositivo. Nessun account, nessuna statistica, nessuna pubblicità.

| Dove | Chiave | Cosa |
|---|---|---|
| memoria del browser | `dcw1` | la partita in corso e tutte le opzioni |
| | `dcw_partite` | le altre quattro partite |
| | `dcw1_codice` | il codice di salvataggio, se c'è |
| | `dcw1_bug` | la bacheca dei bug |
| | `dcw3` | il gioco in 3D |
| archivio (IndexedDB) | `dcw-officina` | varianti, pacchetti, voci, cronologia |

Nelle app gli stessi dati stanno nella cartella dell'app:
| | |
|---|---|
| Windows | `%APPDATA%\Dante Comedy World` |
| Linux | `~/.config/Dante Comedy World` |
| Mac | `~/Library/Application Support/Dante Comedy World` |
| Android | dentro l'app: si perdono solo disinstallando o cancellando i dati |

## `save`
Un oggetto solo (`core.js`). Voci principali: `level` e `tappa` (dove si è arrivati), `pages`, `patches`, `copie`, `dischi`, `gatti`, `florins`, `armi`, `arma`, `trofei`, `stat`, `best`, `grado` (difficoltà), `grafica`, `skin`, `pad`, `barra`.
Si salva con `storeSave()`. Un campo nuovo va aggiunto con un valore di partenza: le partite vecchie si aprono sempre.

## Cinque partite (`partite.js`)
Cambia solo quello che è della partita (elenco `MIE9`). Volumi, grafica, pad e pacchetti sono del dispositivo.

## Codice di salvataggio (`nuvola.js`)
Al primo progresso, se c'è rete, il gioco può creare un codice di 8 caratteri. Il server tiene solo i progressi. Se due dispositivi sono andati avanti separatamente si **uniscono**, e di ogni cosa resta il valore più alto. Il codice è l'unica chiave: chi lo ha può caricare quella partita.

## Pacchetti `.dcw` (`pacchi.js`)
Un file JSON: immagini, colori, testi, valori, livelli, brani. **Mai codice.** `controlla()` legge ogni campo, taglia quello che è troppo lungo e scarta quello che non conosce. Formato completo in [MOD.md](../MOD.md).

## Officina
Porta chiusa da una password. Nel codice c'è solo un'impronta calcolata sessantamila volte, mai la parola. È una serratura per i curiosi, non una cassaforte: il gioco gira tutto sul dispositivo di chi gioca.

## Il museo
Ogni versione vecchia è una pagina presa dalla storia di git (`tools/museo.py`), con la chiave di salvataggio cambiata: giocare nel museo non tocca mai la partita vera.
