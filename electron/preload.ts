import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
  // File operations
  openGPXFile: () => ipcRenderer.invoke('dialog:openGPX'),
  openVideoFile: () => ipcRenderer.invoke('dialog:openVideo'),
  saveExport: () => ipcRenderer.invoke('dialog:saveExport'),

  // Export operations
  exportProRes: (args: any) => ipcRenderer.invoke('export:prores', args),
  exportPNGSequence: (args: any) => ipcRenderer.invoke('export:png-sequence', args),
  onExportProgress: (callback: (progress: number) => void) => {
    ipcRenderer.on('export:progress', (_event, progress) => callback(progress));
  },

  // Window controls
  minimizeWindow: () => ipcRenderer.send('window:minimize'),
  maximizeWindow: () => ipcRenderer.send('window:maximize'),
  closeWindow: () => ipcRenderer.send('window:close'),
});

