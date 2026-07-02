import { contextBridge, ipcRenderer } from 'electron';

type SaveExportOptions = {
  codec: 'prores' | 'h264' | 'h265' | 'png-sequence';
  defaultName?: string;
};

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
  // File operations
  openGPXFile: () => ipcRenderer.invoke('dialog:openGPX'),
  openVideoFile: () => ipcRenderer.invoke('dialog:openVideo'),
  openAudioFile: () => ipcRenderer.invoke('dialog:openAudio'),
  saveExport: (options: SaveExportOptions) => ipcRenderer.invoke('dialog:saveExport', options),

  // Export operations
  exportVideo: (args: any) => ipcRenderer.invoke('export:video', args),
  exportPNGSequence: (args: any) => ipcRenderer.invoke('export:png-sequence', args),
  onExportProgress: (callback: (data: { stage: string; progress: number }) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: { stage: string; progress: number }) => {
      callback(data);
    };
    ipcRenderer.on('export:progress', listener);
    return () => ipcRenderer.removeListener('export:progress', listener);
  },

  // Window controls
  minimizeWindow: () => ipcRenderer.send('window:minimize'),
  maximizeWindow: () => ipcRenderer.send('window:maximize'),
  closeWindow: () => ipcRenderer.send('window:close'),
});

