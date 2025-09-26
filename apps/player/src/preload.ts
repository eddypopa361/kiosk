import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  setDeviceKey: (deviceKey: string) => ipcRenderer.invoke('set-device-key', deviceKey),
  setDeviceToken: (deviceToken: string, deviceId: string) => ipcRenderer.invoke('set-device-token', deviceToken, deviceId),
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  relaunchApp: () => ipcRenderer.invoke('relaunch-app'),
});

declare global {
  interface Window {
    electronAPI: {
      getConfig: () => Promise<any>;
      setDeviceKey: (deviceKey: string) => Promise<boolean>;
      setDeviceToken: (deviceToken: string, deviceId: string) => Promise<boolean>;
      getAppVersion: () => Promise<string>;
      relaunchApp: () => Promise<void>;
    };
  }
}
