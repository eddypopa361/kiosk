import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import Store from 'electron-store';

const store = new Store();

let mainWindow: BrowserWindow;

const createWindow = (): void => {
  mainWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    fullscreen: true,
    kiosk: true,
    frame: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  const deviceKey = store.get('deviceKey') || process.env.DEVICE_KEY || 'demo_device_key_1';
  const serverUrl = process.env.SERVER_URL || 'http://localhost:3000';
  
  mainWindow.loadURL(`${serverUrl}/player?device_key=${deviceKey}`);

  mainWindow.setMenuBarVisibility(false);

  mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
    const allowedUrls = [serverUrl];
    const url = new URL(navigationUrl);
    if (!allowedUrls.some(allowed => url.origin === allowed)) {
      event.preventDefault();
    }
  });

  mainWindow.webContents.on('crashed', () => {
    console.log('Renderer process crashed, reloading...');
    setTimeout(() => {
      mainWindow.reload();
    }, 1000);
  });

  mainWindow.on('closed', () => {
    mainWindow = null as any;
  });
};

app.whenReady().then(createWindow);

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

ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

ipcMain.handle('get-config', () => {
  return {
    deviceKey: store.get('deviceKey'),
    serverUrl: store.get('serverUrl', 'http://localhost:3000'),
  };
});

ipcMain.handle('set-device-key', (event, deviceKey: string) => {
  store.set('deviceKey', deviceKey);
  return true;
});

ipcMain.handle('set-server-url', (event, serverUrl: string) => {
  store.set('serverUrl', serverUrl);
  return true;
});

app.on('before-quit', (event) => {
  if (!app.isQuiting) {
    event.preventDefault();
  }
});
