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
export {};
//# sourceMappingURL=preload.d.ts.map