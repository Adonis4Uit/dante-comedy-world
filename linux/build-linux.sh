#!/usr/bin/env bash
# Dante Comedy World per Linux: dai file di Electron (cartella fatta da @electron/packager) crea
#   Dante-Comedy-World-<v>-x86_64.AppImage   (tutte le distribuzioni, senza installare)
#   dante-comedy-world_<v>_amd64.deb         (Ubuntu, Debian, Kali, Mint, Pop!_OS, Zorin, elementary…)
#   dante-comedy-world-<v>-1.x86_64.rpm      (Fedora, openSUSE, RHEL, Rocky, Alma, Nobara…)
#   Dante-Comedy-World-<v>-linux-x64.tar.gz  (tutte, Arch compresa: install.sh o PKGBUILD)
# Uso: bash linux/build-linux.sh <versione> <cartella-electron> [cartella-di-uscita]
set -euo pipefail
V="$1"; SRC="$2"; OUT="${3:-$PWD}"; mkdir -p "$OUT"; OUT="$(cd "$OUT" && pwd)"
R="$(cd "$(dirname "$0")/.." && pwd)"; L="$R/linux"; ICON="$R/desktop/icona.png"
EXE=dante-comedy-world; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
[ -x "$SRC/$EXE" ] || { echo "manca $SRC/$EXE"; exit 1; }
desktop() { sed "s#@EXEC@#$1#" "$L/dante-comedy-world.desktop"; }
# @electron/packager crea la cartella con permessi 700: qui si rimettono quelli giusti per tutti i pacchetti.
cp -a "$SRC" "$T/norm"; SRC="$T/norm"; chmod -R u+rwX,go+rX,go-w "$SRC"; chmod 755 "$SRC" "$SRC/$EXE"
find "$SRC" -maxdepth 1 -type f \( -name '*.so*' -o -name 'chrome_crashpad_handler' -o -name 'chrome-sandbox' \) -exec chmod 755 {} +

# --- tar.gz (con install.sh e uninstall.sh) ---
D="$T/Dante-Comedy-World-$V-linux-x64"; mkdir -p "$D"; cp -a "$SRC" "$D/app"
cp "$ICON" "$D/dante-comedy-world.png"; cp "$L/install.sh" "$L/uninstall.sh" "$L/PKGBUILD" "$D/"; chmod +x "$D/install.sh" "$D/uninstall.sh"
sed -i "s/@VERSION@/$V/" "$D/PKGBUILD"; cp "$L/LEGGIMI.txt" "$D/LEGGIMI.txt"; echo "$V" > "$D/VERSION"
tar -C "$T" -czf "$OUT/Dante-Comedy-World-$V-linux-x64.tar.gz" "Dante-Comedy-World-$V-linux-x64"; echo "ok tar.gz"

# --- staging comune per deb e rpm: /opt/dante-comedy-world, /usr/bin, /usr/share ---
P="$T/root"; mkdir -p "$P/opt" "$P/usr/bin" "$P/usr/share/applications" "$P/usr/share/icons/hicolor/512x512/apps" "$P/usr/share/pixmaps"
cp -a "$SRC" "$P/opt/dante-comedy-world"; ln -s /opt/dante-comedy-world/dante-comedy-world "$P/usr/bin/dante-comedy-world"
desktop "/opt/dante-comedy-world/dante-comedy-world %U" > "$P/usr/share/applications/dante-comedy-world.desktop"
cp "$ICON" "$P/usr/share/icons/hicolor/512x512/apps/dante-comedy-world.png"; cp "$ICON" "$P/usr/share/pixmaps/dante-comedy-world.png"
SZ=$(du -sk "$P" | cut -f1)

# --- .deb ---
if command -v dpkg-deb >/dev/null; then
  B="$T/deb"; cp -a "$P" "$B"; mkdir -p "$B/DEBIAN"
  cat > "$B/DEBIAN/control" <<C
Package: dante-comedy-world
Version: $V
Section: games
Priority: optional
Architecture: amd64
Installed-Size: $SZ
Depends: libgtk-3-0 | libgtk-3-0t64, libnss3, libxss1, libasound2 | libasound2t64, libgbm1, libdrm2, libxkbfile1, libsecret-1-0, xdg-utils
Maintainer: AdoniS4U <noreply@adonisgagliardi.com>
Homepage: https://github.com/Adonis4Uit/dante-comedy-world
Description: Dante Comedy World - gioco a piattaforme a 8 bit
 Parodia della Divina Commedia di AdoniS4U: Beatrice, chitarrista punk, scappa dal
 Paradiso e finisce prigioniera di Lucifero. Dante e Virgilio scendono a riprenderla.
C
  printf '#!/bin/sh\nset -e\nchown root:root /opt/dante-comedy-world/chrome-sandbox 2>/dev/null || true\nchmod 4755 /opt/dante-comedy-world/chrome-sandbox 2>/dev/null || true\nupdate-desktop-database -q /usr/share/applications 2>/dev/null || true\ngtk-update-icon-cache -q -t -f /usr/share/icons/hicolor 2>/dev/null || true\n' > "$B/DEBIAN/postinst"
  printf '#!/bin/sh\nupdate-desktop-database -q /usr/share/applications 2>/dev/null || true\n' > "$B/DEBIAN/postrm"
  chmod 755 "$B/DEBIAN/postinst" "$B/DEBIAN/postrm"
  dpkg-deb --root-owner-group -Zxz --build "$B" "$OUT/dante-comedy-world_${V}_amd64.deb" >/dev/null; echo "ok deb"
fi

# --- .rpm ---
if command -v rpmbuild >/dev/null; then
  RB="$T/rpm"; mkdir -p "$RB"/{BUILD,RPMS,SOURCES,SPECS,SRPMS}
  cat > "$RB/SPECS/dante-comedy-world.spec" <<S
%global debug_package %{nil}
%global __strip /bin/true
%global _build_id_links none
%define __brp_check_rpaths %{nil}
Name: dante-comedy-world
Version: $V
Release: 1
Summary: Dante Comedy World - gioco a piattaforme a 8 bit
License: Proprietary
URL: https://github.com/Adonis4Uit/dante-comedy-world
BuildArch: x86_64
AutoReqProv: no
Requires: libgtk-3.so.0()(64bit), libnss3.so()(64bit), libasound.so.2()(64bit), libXss.so.1()(64bit), libgbm.so.1()(64bit), xdg-utils
%description
Parodia della Divina Commedia: Dante e Virgilio scendono all'Inferno a riprendersi Beatrice.
%install
mkdir -p %{buildroot}
cp -a $P/. %{buildroot}/
%post
chmod 4755 /opt/dante-comedy-world/chrome-sandbox 2>/dev/null || true
update-desktop-database -q /usr/share/applications 2>/dev/null || true
%files
%defattr(-,root,root,-)
/opt/dante-comedy-world
/usr/bin/dante-comedy-world
/usr/share/applications/dante-comedy-world.desktop
/usr/share/icons/hicolor/512x512/apps/dante-comedy-world.png
/usr/share/pixmaps/dante-comedy-world.png
S
  rpmbuild -bb --define "_topdir $RB" "$RB/SPECS/dante-comedy-world.spec" >/dev/null 2>&1 && cp "$RB"/RPMS/x86_64/*.rpm "$OUT/" && echo "ok rpm" || echo "rpm non creato"
fi

# --- AppImage ---
A="$T/AppDir"; mkdir -p "$A/usr/lib"; cp -a "$SRC" "$A/usr/lib/dante-comedy-world"
cp "$ICON" "$A/dante-comedy-world.png"; ln -s dante-comedy-world.png "$A/.DirIcon"; desktop "dante-comedy-world %U" > "$A/dante-comedy-world.desktop"
cat > "$A/AppRun" <<'R'
#!/bin/sh
HERE="$(dirname "$(readlink -f "$0")")"
exec "$HERE/usr/lib/dante-comedy-world/dante-comedy-world" --no-sandbox "$@"
R
chmod +x "$A/AppRun"
AT="${APPIMAGETOOL:-$T/appimagetool}"
if [ ! -x "$AT" ]; then curl -fsSL -o "$AT" https://github.com/AppImage/appimagetool/releases/download/continuous/appimagetool-x86_64.AppImage && chmod +x "$AT" || true; fi
if [ -x "$AT" ]; then ARCH=x86_64 APPIMAGE_EXTRACT_AND_RUN=1 "$AT" --no-appstream "$A" "$OUT/Dante-Comedy-World-$V-x86_64.AppImage" >/dev/null 2>&1 && echo "ok AppImage" || echo "AppImage non creata"; fi
ls -la "$OUT" | grep -i -E "dante" || true
