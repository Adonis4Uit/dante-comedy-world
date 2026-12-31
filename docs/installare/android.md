# Android

Serve Android 7 o più recente e circa 150 MB liberi.

## Dal telefono
1. Apri la pagina delle [Release](https://github.com/Adonis4Uit/dante-comedy-world/releases/latest) e tocca il file che finisce con **`.apk`**.
2. Quando il browser avvisa, tocca **Scarica comunque**.
3. Apri il file. Android chiede il permesso di installare da questa origine: **Impostazioni › Consenti**, poi indietro.
4. Tocca **Installa**. Se compare Play Protect: **Altri dettagli › Installa comunque**.

L'avviso c'è perché l'app non viene dal Play Store.

## Aggiornare
Installa l'APK nuovo sopra al vecchio: la partita resta.
Se dice «App non installata», la firma di prova è cambiata: crea prima un codice (menu › Salvataggio), disinstalla, installa e rimetti il codice.

## Con il cavo, dal computer
```
adb devices                                   # il telefono deve comparire
adb install -r Dante-Comedy-World-0.1.21.apk  # -r = sopra a quella vecchia
adb shell monkey -p com.adonis4u.dantecomedyworld.prova 1   # la apre
adb uninstall com.adonis4u.dantecomedyworld.prova           # la toglie, partita compresa
```
Prima bisogna accendere **Opzioni sviluppatore › Debug USB**. `adb` si scarica con gli [Android platform tools](https://developer.android.com/tools/releases/platform-tools).

## Consigli
- **Gamepad**: accoppialo in Bluetooth, il gioco lo riconosce da solo.
- **Scatta?** Opzioni › Schermo: 16 bit, oppure super grafica leggera.
- **Batteria**: 8 bit consuma meno. E ha più dignità.
- **Cartoline e foto** finiscono in Immagini › Dante Comedy World.
