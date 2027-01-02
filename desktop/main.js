// Dante Comedy World per computer: una finestra a tutto schermo con dentro il gioco. La pagina non va in rete:
// salvataggi col codice, avviso di versione nuova e pacchetti passano da qui, e solo verso adonisgagliardi.com/dantecomedyworld/api/.
const { app, BrowserWindow, Menu, ipcMain, session, shell } = require('electron');
const { pathToFileURL } = require('url'), SITO = 'https://adonisgagliardi.com/dantecomedyworld/', PAGINE = ['index.html', 'gestore.html', 'museo-010.html', 'museo-011.html', 'museo-012.html', 'museo-013.html', 'museo-014.html', 'museo-015.html', 'museo-016.html', 'museo-017.html', 'museo-018.html', 'museo-019.html', 'museo-0110.html', 'museo-0111.html', 'museo-0112.html', 'museo-0113.html', 'museo-0114.html', 'museo-0115.html', 'museo-0116.html', 'museo-0117.html', 'museo-0118.html', 'museo-0119.html', 'museo-0120.html', 'museo-0121.html', 'museo-0122.html', 'museo-0123.html', 'museo-0124.html', 'museo-0125.html', 'museo-0126.html', 'museo-0127.html', 'museo-0128.html', 'museo-0129.html', 'museo-0130.html', 'museo-0131.html', 'museo-0132.html', 'tre.html', 'tre-prima.html'].map(n => pathToFileURL(require('path').join(__dirname, n)).href);
const path = require('path'), fs = require('fs');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();
let win = null; const file = () => path.join(app.getPath('userData'), 'finestra.json');
const leggi = () => { try { return JSON.parse(fs.readFileSync(file(), 'utf8')); } catch (e) { return { pieno: true }; } };
const scrivi = o => { try { fs.writeFileSync(file(), JSON.stringify(o)); } catch (e) { /* cartella non scrivibile */ } };
function crea() {
  const s = leggi(); Menu.setApplicationMenu(null);
  win = new BrowserWindow({ width: 1280, height: 720, minWidth: 480, minHeight: 270, backgroundColor: '#000000', show: false, title: 'Dante Comedy World', icon: fs.existsSync(icona(s.icona || '')) ? icona(s.icona || '') : path.join(__dirname, 'icona.png'), fullscreen: s.pieno !== false, autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, backgroundThrottling: true } });
  win.once('ready-to-show', () => { win.show(); win.focus(); });
  const di = () => { if (win) { win.webContents.send('pieno', win.isFullScreen()); scrivi({ ...leggi(), pieno: win.isFullScreen() }); } };
  win.on('enter-full-screen', di); win.on('leave-full-screen', di); win.webContents.on('did-finish-load', () => win && win.webContents.send('pieno', win.isFullScreen()));
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', (e, u) => { if (!PAGINE.includes(String(u).split('#')[0])) e.preventDefault(); }); win.on('closed', () => { win = null; });
  win.loadFile(path.join(__dirname, 'index.html'));
}
ipcMain.on('schermo', () => { if (win) win.setFullScreen(!win.isFullScreen()); });
ipcMain.on('esci', () => app.quit());
// L'icona della finestra e della barra: resta quella scelta anche la prossima volta.
const icona = id => path.join(__dirname, /^[a-z0-9]{1,20}$/.test(id) ? 'icona-' + id + '.png' : 'icona.png');
ipcMain.on('icona', (e, id) => { const f = icona(id); if (!win || !fs.existsSync(f)) return; try { if (process.platform === 'darwin') app.dock.setIcon(f); else win.setIcon(f); } catch (x) { /* non si può su questo sistema */ } scrivi({ ...leggi(), icona: id }); });
ipcMain.on('apri', (e, l) => { if (l.startsWith(SITO)) shell.openExternal(l); });
ipcMain.handle('chiedi', async (e, cosa, metodo, corpo) => {
  if (!/^(stato|versione|pacchetti|nuovo|salva|carica|pacchetto\/[a-z0-9-]{2,40}\.\d{10,16})$/.test(cosa) || corpo.length > 60000) return { s: 0 };
  try { const r = await session.fromPartition('rete').fetch(SITO + 'api/' + cosa, { method: metodo === 'POST' ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', 'X-Dante': '1' }, body: metodo === 'POST' ? corpo : undefined, credentials: 'omit', signal: AbortSignal.timeout(15000) }); return { s: r.status, t: await r.text() }; } catch (x) { return { s: 0 }; }
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
app.on('activate', () => { if (!win) crea(); });
app.whenReady().then(() => {
  // Il gioco non chiede permessi e non apre connessioni: si rifiuta tutto quello che non è un file suo.
  session.defaultSession.setPermissionRequestHandler((w, p, ok, d) => ok(p === 'clipboard-sanitized-write' || (p === 'media' && !(d && d.mediaTypes || []).includes('video')))); // microfono: solo per «Le tue voci»
  session.defaultSession.webRequest.onBeforeRequest((r, ok) => ok({ cancel: !/^(file|data|blob|devtools):/.test(r.url) })); crea();
});
