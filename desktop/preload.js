// Small bridge so the Escape pause menu can quit the desktop game.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('chezburberDesktop', {
  quit: () => ipcRenderer.send('quit-game'),
  toggleFullscreen: () => ipcRenderer.send('toggle-fullscreen'),
  printCertificate: () => ipcRenderer.send('print-certificate'),
  // Keep one listener per preview so Print and Save as PDF can be used again after Cancel.
  onPrintResult: cb => { ipcRenderer.removeAllListeners('print-result'); ipcRenderer.on('print-result', (_event, reason) => cb(reason)) },
  saveCertificatePdf: name => ipcRenderer.send('save-certificate-pdf', name),
  onPdfResult: cb => { ipcRenderer.removeAllListeners('pdf-result'); ipcRenderer.on('pdf-result', (_event, res) => cb(res)) },
});
