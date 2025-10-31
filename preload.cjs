const { contextBridge, ipcRenderer } = require('electron');

// Exponer APIs seguras al renderer process si es necesario
contextBridge.exposeInMainWorld('electron', {
  platform: process.platform,
  version: process.versions.electron,
  // IPC methods
  closeOverlay: () => ipcRenderer.send('close-overlay'),
  sendQuickMmrChange: (data) => ipcRenderer.send('quick-mmr-change', data),
  onQuickMmrChange: (callback) => ipcRenderer.on('quick-mmr-change', (event, data) => callback(data))
});
