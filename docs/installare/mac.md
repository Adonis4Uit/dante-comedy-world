# Mac

| Il tuo Mac | File |
|---|---|
| M1, M2, M3 e successivi | `…-Mac-AppleSilicon.zip` |
| Intel | `…-Mac-Intel.zip` |

Non sai quale? Menu Apple › Informazioni su questo Mac.

## Installare
1. Scarica lo zip dalle [Release](https://github.com/Adonis4Uit/dante-comedy-world/releases/latest) e aprilo.
2. Trascina **Dante Comedy World** in Applicazioni.
3. Aprilo. Il Mac dice che non può verificarlo: chiudi, poi **Impostazioni › Privacy e sicurezza › Apri comunque**. Si fa una volta sola.

## Dal terminale
```bash
V=0.1.22; A=AppleSilicon      # oppure Intel
curl -LO "https://github.com/Adonis4Uit/dante-comedy-world/releases/download/v$V/Dante-Comedy-World-$V-Mac-$A.zip"
shasum -a 256 Dante-Comedy-World-$V-Mac-$A.zip      # da confrontare con la pagina della Release
ditto -x -k Dante-Comedy-World-$V-Mac-$A.zip /Applications
xattr -dr com.apple.quarantine "/Applications/Dante Comedy World.app"   # toglie il blocco del primo avvio
open -a "Dante Comedy World"
```
`xattr` dice al Mac che di questa app ti fidi: fallo solo dopo aver confrontato il numero.

## Togliere
Butta l'app nel cestino. La partita sta in `~/Library/Application Support/Dante Comedy World`.
