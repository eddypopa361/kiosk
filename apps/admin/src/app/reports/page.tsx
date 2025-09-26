'use client';

import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Device {
  id: string;
  name: string;
  location: string;
  status: string;
}

interface UsageData {
  assetId: string;
  assetName: string;
  playCount: number;
  totalPlaytimeSec: number;
}

interface UptimeData {
  deviceId: string;
  deviceName: string;
  uptimePercentage: number;
  totalHeartbeats: number;
  lastSeen: string;
}

interface ErrorData {
  id: string;
  deviceName: string;
  message: string;
  createdAt: string;
}

export default function ReportsPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [usageData, setUsageData] = useState<UsageData[]>([]);
  const [uptimeData, setUptimeData] = useState<UptimeData[]>([]);
  const [errorData, setErrorData] = useState<ErrorData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDevices();
    
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    setDateFrom(weekAgo.toISOString().split('T')[0]);
    setDateTo(today.toISOString().split('T')[0]);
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

  const fetchReports = async () => {
    if (!dateFrom || !dateTo) {
      alert('Please select date range');
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({
        from: dateFrom,
        to: dateTo,
        ...(selectedDevice && { deviceId: selectedDevice }),
      });

      const [usageResponse, uptimeResponse, errorsResponse] = await Promise.all([
        fetch(`/api/reports/usage?${params}`),
        fetch(`/api/reports/uptime?${params}`),
        fetch(`/api/reports/errors?${params}`),
      ]);

      if (usageResponse.ok) {
        const usage = await usageResponse.json();
        setUsageData(usage.data || []);
      }

      if (uptimeResponse.ok) {
        const uptime = await uptimeResponse.json();
        setUptimeData(uptime.data || []);
      }

      if (errorsResponse.ok) {
        const errors = await errorsResponse.json();
        setErrorData(errors.data || []);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
      alert('Error fetching reports');
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = async (reportType: string) => {
    try {
      const params = new URLSearchParams({
        from: dateFrom,
        to: dateTo,
        format: 'csv',
        ...(selectedDevice && { deviceId: selectedDevice }),
      });

      const response = await fetch(`/api/reports/${reportType}?${params}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportType}-report-${dateFrom}-to-${dateTo}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Error exporting CSV');
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Reports &amp; Analytics</h1>
      
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Filters</h2>
        <p className="text-gray-600 mb-4">Select date range and device for reports</p>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">From Date</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">To Date</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Device (Optional)</label>
              <select
                value={selectedDevice}
                onChange={(e) => setSelectedDevice(e.target.value)}
                className="w-full p-2 border rounded-md"
              >
                <option value="">All Devices</option>
                {devices.map((device) => (
                  <option key={device.id} value={device.id}>
                    {device.name} - {device.location}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button 
                onClick={fetchReports} 
                disabled={loading} 
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Loading...' : 'Generate Reports'}
              </button>
            </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex flex-row items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold">Asset Usage</h2>
            <p className="text-gray-600">Play count and total playtime per asset</p>
          </div>
          <button 
            onClick={() => exportCSV('usage')} 
            className="border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-50"
          >
            Export CSV
          </button>
        </div>
          {usageData.length > 0 ? (
            <>
              <div className="h-64 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={usageData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="assetName" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="playCount" fill="#8884d8" name="Play Count" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 p-2 text-left">Asset</th>
                      <th className="border border-gray-300 p-2 text-left">Play Count</th>
                      <th className="border border-gray-300 p-2 text-left">Total Playtime</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usageData.map((item, index) => (
                      <tr key={index}>
                        <td className="border border-gray-300 p-2">{item.assetName}</td>
                        <td className="border border-gray-300 p-2">{item.playCount}</td>
                        <td className="border border-gray-300 p-2">
                          {Math.round(item.totalPlaytimeSec / 60)} minutes
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="text-gray-500">No usage data available for the selected period.</p>
          )}
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex flex-row items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold">Device Uptime</h2>
            <p className="text-gray-600">Device availability and heartbeat statistics</p>
          </div>
          <button 
            onClick={() => exportCSV('uptime')} 
            className="border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-50"
          >
            Export CSV
          </button>
        </div>
          {uptimeData.length > 0 ? (
            <>
              <div className="h-64 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={uptimeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="deviceName" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="uptimePercentage" fill="#82ca9d" name="Uptime %" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 p-2 text-left">Device</th>
                      <th className="border border-gray-300 p-2 text-left">Uptime %</th>
                      <th className="border border-gray-300 p-2 text-left">Total Heartbeats</th>
                      <th className="border border-gray-300 p-2 text-left">Last Seen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uptimeData.map((item, index) => (
                      <tr key={index}>
                        <td className="border border-gray-300 p-2">{item.deviceName}</td>
                        <td className="border border-gray-300 p-2">{item.uptimePercentage.toFixed(1)}%</td>
                        <td className="border border-gray-300 p-2">{item.totalHeartbeats}</td>
                        <td className="border border-gray-300 p-2">
                          {new Date(item.lastSeen).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="text-gray-500">No uptime data available for the selected period.</p>
          )}
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-row items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold">Error Log</h2>
            <p className="text-gray-600">Recent errors and issues</p>
          </div>
          <button 
            onClick={() => exportCSV('errors')} 
            className="border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-50"
          >
            Export CSV
          </button>
        </div>
          {errorData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 p-2 text-left">Device</th>
                    <th className="border border-gray-300 p-2 text-left">Error Message</th>
                    <th className="border border-gray-300 p-2 text-left">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {errorData.map((item) => (
                    <tr key={item.id}>
                      <td className="border border-gray-300 p-2">{item.deviceName}</td>
                      <td className="border border-gray-300 p-2">{item.message}</td>
                      <td className="border border-gray-300 p-2">
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No errors found for the selected period.</p>
          )}
      </div>
    </div>
  );
}
