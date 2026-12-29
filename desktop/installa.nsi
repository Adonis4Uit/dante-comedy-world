; Programma di installazione per Windows (fatto con NSIS). Si installa senza permessi di amministratore.
; Uso: makensis -DVER=0.1.1 -DICO=<icona.ico> -DSRC=<cartella dell'app> -DOUT=<file.exe> desktop/installa.nsi (percorsi completi)
Unicode true
SetCompressor /SOLID lzma
!include "MUI2.nsh"
!define NOME "Dante Comedy World"
!define REG "Software\Microsoft\Windows\CurrentVersion\Uninstall\DanteComedyWorld"
Name "${NOME}"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\${NOME}"
InstallDirRegKey HKCU "${REG}" "InstallLocation"
RequestExecutionLevel user
VIProductVersion "${VER}.0"
VIAddVersionKey "ProductName" "${NOME}"
VIAddVersionKey "CompanyName" "AdoniS4U (Adonis Gagliardi)"
VIAddVersionKey "LegalCopyright" "(c) 2026 AdoniS4U (Adonis Gagliardi)"
VIAddVersionKey "FileDescription" "Installazione di ${NOME}"
VIAddVersionKey "FileVersion" "${VER}"
!define MUI_ICON "${ICO}"
!define MUI_UNICON "${ICO}"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${NOME}.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Gioca subito"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Italian"
!insertmacro MUI_LANGUAGE "English"

Section "Gioco"
  SetOutPath "$INSTDIR"
  File /r "${SRC}/*"
  WriteUninstaller "$INSTDIR\Disinstalla.exe"
  CreateShortCut "$SMPROGRAMS\${NOME}.lnk" "$INSTDIR\${NOME}.exe"
  CreateShortCut "$DESKTOP\${NOME}.lnk" "$INSTDIR\${NOME}.exe"
  WriteRegStr HKCU "${REG}" "DisplayName" "${NOME}"
  WriteRegStr HKCU "${REG}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${REG}" "Publisher" "AdoniS4U (Adonis Gagliardi)"
  WriteRegStr HKCU "${REG}" "DisplayIcon" "$INSTDIR\${NOME}.exe"
  WriteRegStr HKCU "${REG}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REG}" "UninstallString" '"$INSTDIR\Disinstalla.exe"'
  WriteRegDWORD HKCU "${REG}" "NoModify" 1
  WriteRegDWORD HKCU "${REG}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  ; Si toglie solo la cartella del gioco: i salvataggi restano in %APPDATA%.
  IfFileExists "$INSTDIR\${NOME}.exe" 0 +2
  RMDir /r "$INSTDIR"
  Delete "$SMPROGRAMS\${NOME}.lnk"
  Delete "$DESKTOP\${NOME}.lnk"
  DeleteRegKey HKCU "${REG}"
SectionEnd
