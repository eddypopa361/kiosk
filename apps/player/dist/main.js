"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
class KioskPlayer {
    constructor() {
        this.mainWindow = null;
        this.config = {};
        this.isDev = process.argv.includes('--dev');
        this.configPath = path.join(os.homedir(), '.kiosk-player', 'config.json');
        this.loadConfig();
    }
    loadConfig() {
        try {
            const configDir = path.dirname(this.configPath);
            if (!fs.existsSync(configDir)) {
                fs.mkdirSync(configDir, { recursive: true });
            }
            if (fs.existsSync(this.configPath)) {
                const configData = fs.readFileSync(this.configPath, 'utf8');
                this.config = JSON.parse(configData);
            }
        }
        catch (error) {
            console.error('Error loading config:', error);
            this.config = {};
        }
    }
    saveConfig() {
        try {
            const configDir = path.dirname(this.configPath);
            if (!fs.existsSync(configDir)) {
                fs.mkdirSync(configDir, { recursive: true });
            }
            fs.writeFileSync(this.configPath, JSON.stringify(this.config, null, 2));
        }
        catch (error) {
            console.error('Error saving config:', error);
        }
    }
    createWindow() {
        const primaryDisplay = electron_1.screen.getPrimaryDisplay();
        const { width, height } = primaryDisplay.workAreaSize;
        this.mainWindow = new electron_1.BrowserWindow({
            width: this.isDev ? 1200 : width,
            height: this.isDev ? 800 : height,
            fullscreen: !this.isDev,
            kiosk: !this.isDev,
            autoHideMenuBar: true,
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true,
                preload: path.join(__dirname, 'preload.js'),
            },
        });
        if (this.isDev) {
            this.mainWindow.webContents.openDevTools();
        }
        this.setupIpcHandlers();
        this.loadPlayerPage();
    }
    setupIpcHandlers() {
        electron_1.ipcMain.handle('get-config', () => {
            return this.config;
        });
        electron_1.ipcMain.handle('set-device-key', (_, deviceKey) => {
            this.config.deviceKey = deviceKey;
            this.saveConfig();
            return true;
        });
        electron_1.ipcMain.handle('set-device-token', (_, deviceToken, deviceId) => {
            this.config.deviceToken = deviceToken;
            this.config.deviceId = deviceId;
            this.saveConfig();
            return true;
        });
        electron_1.ipcMain.handle('get-app-version', () => {
            return electron_1.app.getVersion();
        });
        electron_1.ipcMain.handle('relaunch-app', () => {
            electron_1.app.relaunch();
            electron_1.app.exit();
        });
    }
    loadPlayerPage() {
        if (!this.mainWindow)
            return;
        const apiUrl = this.config.apiUrl || 'http://localhost:3000';
        const deviceKey = this.config.deviceKey || '';
        const playerUrl = `${apiUrl}/player?device_key=${encodeURIComponent(deviceKey)}`;
        this.mainWindow.loadURL(playerUrl).catch((error) => {
            console.error('Error loading player page:', error);
            this.loadErrorPage();
        });
    }
    loadErrorPage() {
        if (!this.mainWindow)
            return;
        const errorHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Kiosk Player - Setup Required</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
            background: #1a1a1a;
            color: white;
          }
          .container {
            text-align: center;
            max-width: 600px;
            padding: 40px;
          }
          .error-icon {
            font-size: 64px;
            margin-bottom: 20px;
          }
          h1 {
            color: #ff6b6b;
            margin-bottom: 20px;
          }
          p {
            font-size: 18px;
            line-height: 1.6;
            margin-bottom: 30px;
          }
          .config-info {
            background: #2a2a2a;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            text-align: left;
          }
          .retry-btn {
            background: #4CAF50;
            color: white;
            border: none;
            padding: 12px 24px;
            font-size: 16px;
            border-radius: 4px;
            cursor: pointer;
            margin: 10px;
          }
          .retry-btn:hover {
            background: #45a049;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="error-icon">⚠️</div>
          <h1>Device Setup Required</h1>
          <p>This kiosk player needs to be configured with a device key.</p>
          
          <div class="config-info">
            <strong>Configuration Location:</strong><br>
            ${this.configPath}
            <br><br>
            <strong>Required Configuration:</strong><br>
            {<br>
            &nbsp;&nbsp;"deviceKey": "your-device-key",<br>
            &nbsp;&nbsp;"apiUrl": "http://your-admin-server:3000"<br>
            }
          </div>
          
          <p>Please contact your administrator to obtain a device key and configure this player.</p>
          
          <button class="retry-btn" onclick="location.reload()">Retry Connection</button>
          <button class="retry-btn" onclick="window.electronAPI.relaunchApp()">Restart App</button>
        </div>
        
        <script>
          window.electronAPI = {
            relaunchApp: () => {
              console.log('Restart requested');
            }
          };
        </script>
      </body>
      </html>
    `;
        this.mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(errorHtml)}`);
    }
    async initialize() {
        await electron_1.app.whenReady();
        this.createWindow();
        electron_1.app.on('activate', () => {
            if (electron_1.BrowserWindow.getAllWindows().length === 0) {
                this.createWindow();
            }
        });
        electron_1.app.on('window-all-closed', () => {
            if (process.platform !== 'darwin') {
                electron_1.app.quit();
            }
        });
    }
}
const kioskPlayer = new KioskPlayer();
kioskPlayer.initialize().catch(console.error);
//# sourceMappingURL=main.js.map