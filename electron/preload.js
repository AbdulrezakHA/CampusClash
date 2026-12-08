// Exposes a minimal bridge so the page can show/handle an EXIT button (only exists inside the desktop app).
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', { quit: () => ipcRenderer.send('cc-quit') });
