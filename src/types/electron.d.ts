export interface ElectronAPI {
  openGPXFile: () => Promise<{ filePath: string; content: string } | null>;
  openVideoFile: () => Promise<string | null>;
  saveExport: () => Promise<string | null>;
  minimizeWindow: () => void;
  maximizeWindow: () => void;
  closeWindow: () => void;
}

declare global {
  interface Window {
    electron: ElectronAPI;
  }
}
