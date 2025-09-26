'use client';

import React, { useState, useEffect } from 'react';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Card } from '@/components/ui/card';

interface Device {
  id: string;
  name: string;
  location: string;
  status: string;
  lastSeenAt: string;
}

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const [messageText, setMessageText] = useState('');
  const [messageDuration, setMessageDuration] = useState(5);
  const [playlistId, setPlaylistId] = useState('');

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const response = await fetch('/api/devices');
      if (response.ok) {
        const data = await response.json();
        setDevices(data.devices);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
    }
  };

  const sendCommand = async (type: string, payload: any = {}) => {
    if (!selectedDevice) {
      alert('Please select a device');
      return;
    }

    try {
      const response = await fetch('/api/commands', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          deviceId: selectedDevice,
          type,
          payloadJson: JSON.stringify(payload),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Command sent: ${data.message}`);
      } else {
        alert('Failed to send command');
      }
    } catch (error) {
      console.error('Error sending command:', error);
      alert('Error sending command');
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Device Management</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 border rounded-lg bg-white shadow">
          <h2 className="text-xl font-semibold mb-4">Devices</h2>
          <div className="space-y-2">
            {devices.map((device) => (
              <div
                key={device.id}
                className={`p-3 border rounded cursor-pointer ${
                  selectedDevice === device.id ? 'bg-blue-100 border-blue-500' : 'hover:bg-gray-50'
                }`}
                onClick={() => setSelectedDevice(device.id)}
              >
                <div className="font-medium">{device.name}</div>
                <div className="text-sm text-gray-600">{device.location}</div>
                <div className={`text-sm ${device.status === 'online' ? 'text-green-600' : 'text-red-600'}`}>
                  {device.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 border rounded-lg bg-white shadow">
          <h2 className="text-xl font-semibold mb-4">Commands</h2>
          <div className="space-y-4">
            <button
              onClick={() => sendCommand('reload')}
              className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300"
              disabled={!selectedDevice}
            >
              Reload Content
            </button>

            <div>
              <input
                type="text"
                placeholder="Playlist ID"
                value={playlistId}
                onChange={(e) => setPlaylistId(e.target.value)}
                className="w-full px-3 py-2 border rounded mb-2"
              />
              <button
                onClick={() => sendCommand('set_playlist_now', { playlistId })}
                className="w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-300"
                disabled={!selectedDevice || !playlistId}
              >
                Set Playlist Now
              </button>
            </div>

            <div>
              <input
                type="text"
                placeholder="Message text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="w-full px-3 py-2 border rounded mb-2"
              />
              <input
                type="number"
                placeholder="Duration (seconds)"
                value={messageDuration}
                onChange={(e) => setMessageDuration(Number(e.target.value))}
                className="w-full px-3 py-2 border rounded mb-2"
              />
              <button
                onClick={() => sendCommand('show_message', { text: messageText, durationSec: messageDuration })}
                className="w-full px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:bg-gray-300"
                disabled={!selectedDevice || !messageText}
              >
                Show Message
              </button>
            </div>

            <button
              onClick={() => sendCommand('reboot')}
              className="w-full px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:bg-gray-300"
              disabled={!selectedDevice}
            >
              Reboot Device
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
