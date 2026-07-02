import { app, BrowserWindow, ipcMain, dialog, protocol } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { setupExportHandlers } from './export-handlers';

let mainWindow: BrowserWindow | null = null;

// Register custom protocol to serve local media files
function setupMediaProtocol() {
  protocol.registerFileProtocol('media', (request, callback) => {
    const url = request.url.replace('media://', '');
    const decodedPath = decodeURIComponent(url);
    try {
      return callback(decodedPath);
    } catch (error) {
      console.error('Failed to load media file:', error);
      return callback({ error: -2 }); // net::FAILED
    }
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    backgroundColor: '#1a1a1a',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    titleBarStyle: 'hidden',
    frame: false,
  });

  // Load the app
  console.log('NODE_ENV:', process.env.NODE_ENV);
  console.log('Current directory:', __dirname);
  
  // Check if running in development mode (Vite dev server running)
  const isDevelopment = process.env.NODE_ENV === 'development' || 
                        process.env.VITE_DEV_SERVER_URL ||
                        !app.isPackaged;
  
  if (isDevelopment) {
    console.log('Loading from Vite dev server...');
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    console.log('Loading from built files...');
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  setupMediaProtocol();
  createWindow();
  setupExportHandlers();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers

// File dialog for GPX import
ipcMain.handle('dialog:openGPX', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [
      { name: 'GPX Files', extensions: ['gpx'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (result.canceled) {
    return null;
  }

  const filePath = result.filePaths[0];
  const content = fs.readFileSync(filePath, 'utf-8');
  return { filePath, content };
});

// File dialog for video import
ipcMain.handle('dialog:openVideo', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [
      { name: 'Video Files', extensions: ['mp4', 'mov', 'avi', 'mkv', 'webm'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (result.canceled) {
    return null;
  }

  return result.filePaths[0];
});

// File dialog for audio import
ipcMain.handle('dialog:openAudio', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [
      { name: 'Audio Files', extensions: ['mp3', 'wav', 'aac', 'm4a', 'ogg', 'flac'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (result.canceled) {
    return null;
  }

  return result.filePaths[0];
});

// File dialog for export
ipcMain.handle('dialog:saveExport', async (_event, options?: {
  codec?: 'prores' | 'h264' | 'h265' | 'png-sequence';
  defaultName?: string;
}) => {
  const codec = options?.codec || 'prores';
  const defaultName = options?.defaultName || 'overlay';

  if (codec === 'png-sequence') {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory', 'createDirectory'],
      title: 'Select folder for PNG sequence export',
    });

    if (result.canceled) {
      return null;
    }

    return result.filePaths[0];
  }

  const extensionByCodec = {
    prores: 'mov',
    h264: 'mp4',
    h265: 'mp4',
  } as const;

  const filtersByCodec = {
    prores: [{ name: 'Apple ProRes 4444', extensions: ['mov'] }],
    h264: [{ name: 'H.264 Video', extensions: ['mp4'] }],
    h265: [{ name: 'H.265/HEVC Video', extensions: ['mp4'] }],
  };

  const result = await dialog.showSaveDialog({
    defaultPath: `${defaultName}.${extensionByCodec[codec]}`,
    filters: filtersByCodec[codec],
  });

  if (result.canceled) {
    return null;
  }

  return result.filePath;
});

// Window controls
ipcMain.on('window:minimize', () => {
  if (mainWindow) {
    mainWindow.minimize();
  }
});

ipcMain.on('window:maximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.on('window:close', () => {
  if (mainWindow) {
    mainWindow.close();
  }
});
