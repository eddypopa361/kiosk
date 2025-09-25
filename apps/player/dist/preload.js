"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    getConfig: () => electron_1.ipcRenderer.invoke('get-config'),
    setDeviceKey: (deviceKey) => electron_1.ipcRenderer.invoke('set-device-key', deviceKey),
    setDeviceToken: (deviceToken, deviceId) => electron_1.ipcRenderer.invoke('set-device-token', deviceToken, deviceId),
    getAppVersion: () => electron_1.ipcRenderer.invoke('get-app-version'),
    relaunchApp: () => electron_1.ipcRenderer.invoke('relaunch-app'),
});
//# sourceMappingURL=preload.js.map