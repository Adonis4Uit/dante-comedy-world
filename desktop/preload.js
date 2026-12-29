const { contextBridge, ipcRenderer } = require('electron');
let pieno = true; ipcRenderer.on('pieno', (e, v) => { pieno = !!v; });
contextBridge.exposeInMainWorld('DCWApp', { esci: () => ipcRenderer.send('esci'), schermo: () => ipcRenderer.send('schermo'), pieno: () => pieno });
