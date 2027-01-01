const { contextBridge, ipcRenderer } = require('electron');
let pieno = true; ipcRenderer.on('pieno', (e, v) => { pieno = !!v; });
contextBridge.exposeInMainWorld('DCWApp', { icona: id => { ipcRenderer.send('icona', String(id)); return true; }, esci: () => ipcRenderer.send('esci'), schermo: () => ipcRenderer.send('schermo'), pieno: () => pieno, rete: () => true, chiedi: (cosa, metodo, corpo) => ipcRenderer.invoke('chiedi', String(cosa), String(metodo), String(corpo)), apri: l => ipcRenderer.send('apri', String(l)) });
