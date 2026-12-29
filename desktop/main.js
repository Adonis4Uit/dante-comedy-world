// Dante Comedy World per computer: una finestra a tutto schermo con dentro il gioco. Niente Internet.
const { app, BrowserWindow, Menu, ipcMain, session } = require('electron');
const path = require('path'), fs = require('fs');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();
let win = null; const file = () => path.join(app.getPath('userData'), 'finestra.json');
const leggi = () => { try { return JSON.parse(fs.readFileSync(file(), 'utf8')); } catch (e) { return { pieno: true }; } };
const scrivi = o => { try { fs.writeFileSync(file(), JSON.stringify(o)); } catch (e) { /* cartella non scrivibile */ } };
function crea() {
  const s = leggi(); Menu.setApplicationMenu(null);
  win = new BrowserWindow({ width: 1280, height: 720, minWidth: 480, minHeight: 270, backgroundColor: '#000000', show: false, title: 'Dante Comedy World', icon: path.join(__dirname, 'icona.png'), fullscreen: s.pieno !== false, autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, backgroundThrottling: true } });
  win.once('ready-to-show', () => { win.show(); win.focus(); });
  const di = () => { if (win) { win.webContents.send('pieno', win.isFullScreen()); scrivi({ pieno: win.isFullScreen() }); } };
  win.on('enter-full-screen', di); win.on('leave-full-screen', di); win.webContents.on('did-finish-load', () => win && win.webContents.send('pieno', win.isFullScreen()));
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', e => e.preventDefault()); win.on('closed', () => { win = null; });
  win.loadFile(path.join(__dirname, 'index.html'));
}
ipcMain.on('schermo', () => { if (win) win.setFullScreen(!win.isFullScreen()); });
ipcMain.on('esci', () => app.quit());
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
app.on('activate', () => { if (!win) crea(); });
app.whenReady().then(() => {
  // Il gioco non chiede permessi e non apre connessioni: si rifiuta tutto quello che non è un file suo.
  session.defaultSession.setPermissionRequestHandler((w, p, ok) => ok(false));
  session.defaultSession.webRequest.onBeforeRequest((r, ok) => ok({ cancel: !/^(file|data|blob|devtools):/.test(r.url) })); crea();
});
