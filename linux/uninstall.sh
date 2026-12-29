#!/usr/bin/env bash
# Toglie Dante Comedy World installata con install.sh (i tuoi dati restano in ~/.config/Dante Comedy World)
if [ "${1:-}" = "--system" ]; then rm -rf /opt/dante-comedy-world /usr/local/bin/dante-comedy-world /usr/share/applications/dante-comedy-world.desktop /usr/share/icons/hicolor/512x512/apps/dante-comedy-world.png
else rm -rf "$HOME/.local/share/dante-comedy-world" "$HOME/.local/bin/dante-comedy-world" "$HOME/.local/share/applications/dante-comedy-world.desktop" "$HOME/.local/share/icons/hicolor/512x512/apps/dante-comedy-world.png"; fi
echo "Dante Comedy World tolta. I dati restano in ~/.config/Dante Comedy World (cancellali a mano se vuoi)."
