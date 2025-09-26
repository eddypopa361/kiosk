'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';

declare global {
  interface Window {
    electronAPI?: {
      getConfig: () => Promise<any>;
      setDeviceKey: (deviceKey: string) => Promise<boolean>;
      setDeviceToken: (deviceToken: string, deviceId: string) => Promise<boolean>;
      getAppVersion: () => Promise<string>;
      relaunchApp: () => Promise<void>;
    };
  }
}

interface DeviceConfig {
  deviceId?: string;
  deviceToken?: string;
  deviceKey?: string;
}

interface Asset {
  assetId: string;
  type: 'image' | 'video' | 'html';
  url: string;
  durationSec: number;
  checksum: string;
}

interface PlaylistItem extends Asset {}

interface Playlist {
  playlistId: string;
  items: PlaylistItem[];
}

interface TimelineEntry {
  from: string;
  to: string;
  playlistId: string;
}

interface Manifest {
  deviceId: string;
  generatedAt: string;
  validForSec: number;
  playlists: Playlist[];
  timeline: TimelineEntry[];
  fallback: {
    playlistId: string;
    items: PlaylistItem[];
  };
  constraints: {
    maxBitrateKbps: number;
    maxWidth: number;
    retryBackoffSec: number[];
  };
}

export default function PlayerPage() {
  const searchParams = useSearchParams();
  const deviceKey = searchParams.get('device_key');
  
  const [config, setConfig] = useState<DeviceConfig>({});
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [currentPlaylist, setCurrentPlaylist] = useState<Playlist | null>(null);
  const [currentAssetIndex, setCurrentAssetIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [heartbeatInterval, setHeartbeatInterval] = useState<NodeJS.Timeout | null>(null);

  const registerDevice = useCallback(async () => {
    if (!deviceKey) {
      setError('No device key provided');
      return;
    }

    if (config.deviceId && config.deviceToken) {
      return config;
    }

    setIsRegistering(true);
    try {
      const response = await fetch('/api/devices/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ deviceKey }),
      });

      if (!response.ok) {
        throw new Error('Failed to register device');
      }

      const data = await response.json();
      const newConfig = {
        deviceId: data.deviceId,
        deviceToken: data.deviceToken,
        deviceKey,
      };

      setConfig(newConfig);

      if (window.electronAPI) {
        await window.electronAPI.setDeviceToken(data.deviceToken, data.deviceId);
      }

      return newConfig;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
      return null;
    } finally {
      setIsRegistering(false);
    }
  }, [deviceKey, config]);

  const fetchManifest = useCallback(async (deviceConfig?: DeviceConfig) => {
    const activeConfig = deviceConfig || config;
    if (!activeConfig.deviceId || !activeConfig.deviceToken) {
      return;
    }

    try {
      const response = await fetch(`/api/devices/${activeConfig.deviceId}/manifest`, {
        headers: {
          'Authorization': `Bearer ${activeConfig.deviceToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch manifest');
      }

      const manifestData: Manifest = await response.json();
      setManifest(manifestData);

      const now = new Date();
      const activeEntry = manifestData.timeline.find(entry => {
        const from = new Date(entry.from);
        const to = new Date(entry.to);
        return now >= from && now <= to;
      });

      if (activeEntry) {
        const playlist = manifestData.playlists.find(p => p.playlistId === activeEntry.playlistId);
        if (playlist) {
          setCurrentPlaylist(playlist);
          setCurrentAssetIndex(0);
        }
      } else {
        setCurrentPlaylist({
          playlistId: manifestData.fallback.playlistId,
          items: manifestData.fallback.items,
        });
        setCurrentAssetIndex(0);
      }

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch manifest');
    }
  }, [config]);

  const sendHeartbeat = useCallback(async () => {
    if (!config.deviceId || !config.deviceToken) return;

    try {
      const appVersion = window.electronAPI ? await window.electronAPI.getAppVersion() : '1.0.0';
      
      await fetch(`/api/devices/${config.deviceId}/heartbeat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.deviceToken}`,
        },
        body: JSON.stringify({
          appVersion,
          metrics: {
            timestamp: new Date().toISOString(),
          },
        }),
      });
    } catch (err) {
      console.error('Heartbeat failed:', err);
    }
  }, [config]);

  useEffect(() => {
    const initializePlayer = async () => {
      if (window.electronAPI) {
        const electronConfig = await window.electronAPI.getConfig();
        if (electronConfig.deviceToken && electronConfig.deviceId) {
          setConfig(electronConfig);
          await fetchManifest(electronConfig);
        } else {
          const newConfig = await registerDevice();
          if (newConfig) {
            await fetchManifest(newConfig);
          }
        }
      } else {
        const newConfig = await registerDevice();
        if (newConfig) {
          await fetchManifest(newConfig);
        }
      }
    };

    initializePlayer();
  }, [deviceKey, registerDevice, fetchManifest]);

  useEffect(() => {
    if (config.deviceId && config.deviceToken) {
      const interval = setInterval(sendHeartbeat, 30000);
      setHeartbeatInterval(interval);
      sendHeartbeat();

      return () => {
        if (interval) clearInterval(interval);
      };
    }
  }, [config, sendHeartbeat]);

  useEffect(() => {
    if (currentPlaylist && currentPlaylist.items.length > 0) {
      const currentAsset = currentPlaylist.items[currentAssetIndex];
      const duration = currentAsset.durationSec * 1000;

      const timer = setTimeout(() => {
        setCurrentAssetIndex((prev) => 
          (prev + 1) % currentPlaylist.items.length
        );
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [currentPlaylist, currentAssetIndex]);

  useEffect(() => {
    const manifestRefreshInterval = setInterval(() => {
      fetchManifest();
    }, 5 * 60 * 1000);

    return () => clearInterval(manifestRefreshInterval);
  }, [fetchManifest]);

  if (error) {
    return (
      <div className="min-h-screen bg-red-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold mb-4">Player Error</h1>
          <p className="text-lg mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-red-700 hover:bg-red-600 px-6 py-3 rounded-lg font-semibold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (isRegistering || !manifest || !currentPlaylist) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-6xl mb-4">⚙️</div>
          <h1 className="text-2xl font-bold mb-4">
            {isRegistering ? 'Registering Device...' : 'Loading Content...'}
          </h1>
          <p className="text-lg">Please wait while the player initializes</p>
        </div>
      </div>
    );
  }

  const currentAsset = currentPlaylist.items[currentAssetIndex];

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {currentAsset && (
        <div className="w-full h-screen flex items-center justify-center">
          {currentAsset.type === 'image' && (
            <img
              src={currentAsset.url}
              alt="Digital Signage Content"
              className="max-w-full max-h-full object-contain"
              onError={(e) => {
                console.error('Image load error:', e);
                console.error('Image URL:', currentAsset.url);
                setError(`Failed to load image: ${currentAsset.url}`);
              }}
              onLoad={() => console.log('Image loaded successfully:', currentAsset.url)}
            />
          )}
          
          {currentAsset.type === 'video' && (
            <video
              src={currentAsset.url}
              autoPlay
              muted
              className="max-w-full max-h-full object-contain"
              onError={() => setError('Failed to load video')}
              onEnded={() => {
                setCurrentAssetIndex((prev) => 
                  (prev + 1) % currentPlaylist.items.length
                );
              }}
            />
          )}
          
          {currentAsset.type === 'html' && (
            <iframe
              src={currentAsset.url}
              className="w-full h-full border-0"
              title="HTML Content"
              onError={() => setError('Failed to load HTML content')}
            />
          )}
        </div>
      )}

      <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm">
        Device: {config.deviceId?.slice(-8)} | 
        Playlist: {currentPlaylist.playlistId.slice(-8)} | 
        Asset: {currentAssetIndex + 1}/{currentPlaylist.items.length}
      </div>
    </div>
  );
}
