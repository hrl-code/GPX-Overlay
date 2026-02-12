import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
  // File operations
  openGPXFile: () => ipcRenderer.invoke('dialog:openGPX'),
  openVideoFile: () => ipcRenderer.invoke('dialog:openVideo'),
  openAudioFile: () => ipcRenderer.invoke('dialog:openAudio'),
  saveExport: () => ipcRenderer.invoke('dialog:saveExport'),

  // Export operations
  exportVideo: (args: any) => ipcRenderer.invoke('export:video', args),
  exportProRes: (args: any) => ipcRenderer.invoke('export:prores', args), // Legacy
  exportPNGSequence: (args: any) => ipcRenderer.invoke('export:png-sequence', args),
  onExportProgress: (callback: (data: { stage: string; progress: number }) => void) => {
    ipcRenderer.on('export:progress', (_event, data) => callback(data));
  },

  // Window controls
  minimizeWindow: () => ipcRenderer.send('window:minimize'),
  maximizeWindow: () => ipcRenderer.send('window:maximize'),
  closeWindow: () => ipcRenderer.send('window:close'),
});

