# Linux

Computer a 64 bit (x86_64), qualunque distribuzione.

| Distribuzione | File | Comando |
|---|---|---|
| Ubuntu, Debian, Mint, Pop!_OS, Zorin, Kali | `.deb` | `sudo apt install ./dante-comedy-world_*_amd64.deb` |
| Fedora, Nobara, RHEL, Rocky, Alma | `.rpm` | `sudo dnf install ./dante-comedy-world-*.x86_64.rpm` |
| openSUSE | `.rpm` | `sudo zypper install --allow-unsigned-rpm ./dante-comedy-world-*.x86_64.rpm` |
| Arch, CachyOS, Manjaro, EndeavourOS, Garuda | `.tar.gz` | `makepkg -si` (vedi sotto) |
| Tutte le altre, Steam Deck compreso | `.AppImage` | si apre e basta |

## Scaricare dal terminale
```bash
V=0.1.21
B="https://github.com/Adonis4Uit/dante-comedy-world/releases/download/v$V"
curl -LO "$B/dante-comedy-world_${V}_amd64.deb"                    # Debian e parenti
curl -LO "$B/dante-comedy-world-$V-1.x86_64.rpm"                   # Fedora e parenti
curl -LO "$B/Dante-Comedy-World-$V-linux-x64.tar.gz"               # Arch, o installazione a mano
curl -LO "$B/Dante-Comedy-World-$V-x86_64.AppImage"                # tutte
sha256sum Dante-Comedy-World-* dante-comedy-world*                 # da confrontare con la pagina della Release
```

## Arch e parenti
```bash
tar xzf Dante-Comedy-World-$V-linux-x64.tar.gz
cd Dante-Comedy-World-$V-linux-x64
makepkg -si
```

## AppImage
```bash
chmod +x Dante-Comedy-World-$V-x86_64.AppImage
./Dante-Comedy-World-$V-x86_64.AppImage
```
Se dice che manca FUSE:
```bash
sudo apt install libfuse2t64 || sudo apt install libfuse2     # Ubuntu e Debian
sudo dnf install fuse-libs                                    # Fedora
sudo pacman -S fuse2                                          # Arch
./Dante-Comedy-World-$V-x86_64.AppImage --appimage-extract-and-run   # oppure senza FUSE
```

## A mano, senza password di amministratore
```bash
tar xzf Dante-Comedy-World-$V-linux-x64.tar.gz && cd Dante-Comedy-World-$V-linux-x64
./install.sh                     # solo per te, in ~/.local
sudo ./install.sh --system       # per tutti, in /opt
./uninstall.sh                   # toglie
```

## Steam Deck e console portatili
1. Modalità desktop, scarica l'AppImage e rendila eseguibile (Proprietà › Permessi).
2. In Steam: Giochi › **Aggiungi un gioco non di Steam** e scegli l'AppImage.
3. Controller: va bene il profilo «Gamepad».

## Togliere
```bash
sudo apt remove dante-comedy-world      # Debian
sudo dnf remove dante-comedy-world      # Fedora
sudo pacman -R dante-comedy-world       # Arch
rm -rf ~/.config/"Dante Comedy World"   # anche la partita, solo se vuoi
```

## Se qualcosa non va
| Succede | Prova |
|---|---|
| non si apre, parla di *sandbox* | `dante-comedy-world --no-sandbox` |
| schermo nero o sfarfallio | `dante-comedy-world --disable-gpu-compositing` |
| su Wayland è sfocato | `dante-comedy-world --ozone-platform=wayland` |
| niente audio | controlla che PipeWire o PulseAudio siano attivi |
| vuoi vedere i messaggi | avviarlo dal terminale |
