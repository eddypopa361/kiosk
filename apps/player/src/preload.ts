import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  getConfig: () => ipcRenderer.invoke('get-config'),
  setDeviceKey: (deviceKey: string) => ipcRenderer.invoke('set-device-key', deviceKey),
  setServerUrl: (serverUrl: string) => ipcRenderer.invoke('set-server-url', serverUrl),
});

declare global {
  interface Window {
    electronAPI: {
      getAppVersion: () => Promise<string>;
      getConfig: () => Promise<{
        deviceKey?: string;
        serverUrl?: string;
      }>;
      setDeviceKey: (deviceKey: string) => Promise<boolean>;
      setServerUrl: (serverUrl: string) => Promise<boolean>;
    };
  }
}
