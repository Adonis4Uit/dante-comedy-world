# Windows

Windows 10 o 11, 64 bit.

| File | Quando |
|---|---|
| `…-Windows-installa.exe` | caso normale: icona sul desktop e nel menu Start |
| `…-Windows-portatile.zip` | chiavetta, computer di un amico, niente installazione |

## Installare
1. Scarica `…-Windows-installa.exe` dalle [Release](https://github.com/Adonis4Uit/dante-comedy-world/releases/latest) e aprilo.
2. «PC protetto da Windows»: **Ulteriori informazioni › Esegui comunque**. Succede con le app senza una firma a pagamento.
3. Avanti, Avanti, **Gioca subito**. Non serve essere amministratori.

## Dal terminale (PowerShell)
```powershell
$v = '0.1.22'
$u = "https://github.com/Adonis4Uit/dante-comedy-world/releases/download/v$v"

# installazione silenziosa
Invoke-WebRequest "$u/Dante-Comedy-World-$v-Windows-installa.exe" -OutFile "$env:TEMP\dante.exe"
Start-Process "$env:TEMP\dante.exe" -ArgumentList '/S' -Wait
& "$env:LOCALAPPDATA\Programs\Dante Comedy World\Dante Comedy World.exe"

# controllo del file: deve coincidere con quello scritto nella pagina della Release
Get-FileHash "$env:TEMP\dante.exe" -Algorithm SHA256
```
Portatile:
```powershell
Expand-Archive "Dante-Comedy-World-$v-Windows-portatile.zip" -DestinationPath .\Dante
```

## Togliere
Impostazioni › App, oppure `%LOCALAPPDATA%\Programs\Dante Comedy World\Disinstalla.exe`.
La partita resta in `%APPDATA%\Dante Comedy World`: cancellala a mano se vuoi ripartire da zero.

## Se qualcosa non va
| Succede | Prova |
|---|---|
| finestra nera | aggiorna i driver della scheda grafica, poi riavvia |
| il 3D dice che manca WebGL 2 | stessa cosa; su portatili con due schede scegli quella potente in Impostazioni › Schermo › Grafica |
| scatta | premi F per la finestra e rimpiccioliscila |
| il gamepad non risponde | collegalo prima di aprire il gioco e premi un tasto |
