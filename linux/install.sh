#!/usr/bin/env bash
# Installa Dante Comedy World dal file .tar.gz (funziona su ogni distribuzione: Ubuntu, Kali, Debian, Fedora, Arch, Manjaro…).
#   ./install.sh            → solo per te, senza password (in ~/.local)
#   sudo ./install.sh --system → per tutti gli utenti (in /opt)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
if [ "${1:-}" = "--system" ]; then
  [ "$(id -u)" = 0 ] || { echo "Per --system serve sudo: sudo ./install.sh --system"; exit 1; }
  DIR=/opt/dante-comedy-world; BIN=/usr/local/bin; APPS=/usr/share/applications; ICONS=/usr/share/icons/hicolor/512x512/apps; FLAG=""
else
  DIR="$HOME/.local/share/dante-comedy-world"; BIN="$HOME/.local/bin"; APPS="$HOME/.local/share/applications"; ICONS="$HOME/.local/share/icons/hicolor/512x512/apps"; FLAG="--no-sandbox"
fi
echo "Installo Dante Comedy World $(cat "$HERE/VERSION" 2>/dev/null) in $DIR"
rm -rf "$DIR"; mkdir -p "$DIR" "$BIN" "$APPS" "$ICONS"; cp -a "$HERE/app/." "$DIR/"
chmod 755 "$DIR"; chmod -R u+rwX,go+rX,go-w "$DIR"; chmod 755 "$DIR/dante-comedy-world"
if [ -z "$FLAG" ]; then chown root:root "$DIR/chrome-sandbox" && chmod 4755 "$DIR/chrome-sandbox"; fi
printf '#!/bin/sh\nexec "%s/dante-comedy-world" %s "$@"\n' "$DIR" "$FLAG" > "$BIN/dante-comedy-world"; chmod +x "$BIN/dante-comedy-world"
cp "$HERE/dante-comedy-world.png" "$ICONS/dante-comedy-world.png"
cat > "$APPS/dante-comedy-world.desktop" <<D
[Desktop Entry]
Type=Application
Name=Dante Comedy World
Comment=Gioco a piattaforme a 8 bit: Dante e Virgilio vanno a riprendersi Beatrice
Exec=$BIN/dante-comedy-world %U
Icon=dante-comedy-world
Terminal=false
Categories=Game;ArcadeGame;
D
command -v update-desktop-database >/dev/null && update-desktop-database -q "$APPS" 2>/dev/null || true
echo "Fatto. Aprila dal menu delle applicazioni o scrivi: dante-comedy-world"
case ":$PATH:" in *":$BIN:"*) ;; *) echo "Nota: $BIN non è nel PATH; aggiungilo o usa l'icona nel menu." ;; esac
