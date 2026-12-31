# Lavorarci: preparare il computer

## Cosa serve
| Programma | Versione | Per cosa |
|---|---|---|
| Git | qualunque | scaricare la repo, costruire il museo |
| Python 3 con **Pillow** e **NumPy** | 3.10 o più | costruire il gioco |
| Node.js | 20 o più | prove, foto, app per computer |
| Playwright con Chromium | recente | prove e foto |
| ffmpeg | qualunque | solo trailer |
| JDK 21 e Android SDK 36 | | solo per l'APK in locale |
| NSIS, rpm, dpkg | | solo per i pacchetti in locale |

## Ubuntu, Debian
```bash
sudo apt update && sudo apt install -y git python3 python3-pil python3-numpy nodejs npm ffmpeg
npm install -g playwright && npx playwright install --with-deps chromium
```
## Fedora
```bash
sudo dnf install -y git python3-pillow python3-numpy nodejs ffmpeg-free
npm install -g playwright && npx playwright install chromium
```
## Arch, CachyOS
```bash
sudo pacman -S --needed git python-pillow python-numpy nodejs npm ffmpeg
npm install -g playwright && npx playwright install chromium
```
## Mac
```bash
brew install git python node ffmpeg
python3 -m pip install --user pillow numpy
npm install -g playwright && npx playwright install chromium
```
## Windows (PowerShell)
```powershell
winget install Git.Git Python.Python.3.12 OpenJS.NodeJS.LTS Gyan.FFmpeg
py -m pip install pillow numpy
npm install -g playwright; npx playwright install chromium
```
Gli script `.sh` si lanciano da **Git Bash**.

## Primo giro
```bash
git clone https://github.com/Adonis4Uit/dante-comedy-world && cd dante-comedy-world
bash tools/prove/controlla.sh      # costruisce index.html e controlla
python3 tools/tre.py               # costruisce il 3D
```
Poi si apre `index.html` nel browser. Il museo ha bisogno di tutta la storia: niente `--depth 1`.

## Provare
```bash
node tests/percorso.mjs 1
node tests/telefono.mjs
node tools/prove/visita.mjs 16 0 2 4 && python3 tools/prove/mosaico.py /tmp/vis16 0 1
```
Nel browser, con `#prova` in fondo all'indirizzo, la console ha l'oggetto `DCW`:
```js
DCW.app.scene = new DCW.Play(3, { tappa: 2 })   // Limbo, tappa 2
DCW.save.florins = 999
```

## App in locale
```bash
# computer
cd desktop && mkdir -p ../corpo && cp main.js preload.js icona.png package.json ../index.html ../gestore.html ../museo/*.html ../museo/*.js ../corpo/ && cd .. 
npx -y electron@45 corpo

# pacchetti per Linux
npx -y @electron/packager@20 corpo "Dante Comedy World" --platform=linux --arch=x64 --electron-version=45.8.2 --out uscita --asar --executable-name=dante-comedy-world
bash linux/build-linux.sh 0.1.21 "uscita/Dante Comedy World-linux-x64" uscita-linux

# Android (JDK 21, ANDROID_HOME impostato)
cd android && ./gradlew assembleRelease
```
Senza firma l'APK esce non firmato: la firma arriva solo dai segreti di GitHub, mai dai file.

## Regole prima di cambiare qualcosa
Si leggono in `CLAUDE.md`. In breve: non si toglie niente, si alza la versione di 0.0.1 per volta, si guarda il risultato in foto, e ogni opzione ha il suo «torna al predefinito».
