'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar, Clock, Plus, Target } from 'lucide-react';

interface Playlist {
  id: string;
  name: string;
  items: any[];
}

interface Device {
  id: string;
  name: string;
  location: string;
  status: string;
}

interface DeviceGroup {
  id: string;
  name: string;
}

interface Schedule {
  id: string;
  name: string;
  playlistId: string;
  rrule: string;
  startAt?: string;
  endAt?: string;
  timezone: string;
  targetType: 'device' | 'group';
  targetId: string;
  createdAt: string;
  playlist: Playlist;
}

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [deviceGroups, setDeviceGroups] = useState<DeviceGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    name: '',
    playlistId: '',
    rrule: 'FREQ=DAILY',
    startAt: '',
    endAt: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    targetType: 'device' as 'device' | 'group',
    targetId: '',
  });
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (!response.ok) {
          router.push('/login');
          return;
        }
        await Promise.all([
          fetchSchedules(),
          fetchPlaylists(),
          fetchDevices(),
          fetchDeviceGroups(),
        ]);
      } catch (err) {
        router.push('/login');
      }
    };

    checkAuth();
  }, [router]);

  const fetchSchedules = async () => {
    try {
      const response = await fetch('/api/schedules');
      if (response.ok) {
        const data = await response.json();
        setSchedules(data.schedules || []);
      }
    } catch (err) {
      console.error('Failed to fetch schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlaylists = async () => {
    try {
      const response = await fetch('/api/playlists');
      if (response.ok) {
        const data = await response.json();
        setPlaylists(data.playlists);
      }
    } catch (err) {
      console.error('Failed to fetch playlists:', err);
    }
  };

  const fetchDevices = async () => {
    try {
      const response = await fetch('/api/devices');
      if (response.ok) {
        const data = await response.json();
        setDevices(data.devices || []);
      }
    } catch (err) {
      console.error('Failed to fetch devices:', err);
    }
  };

  const fetchDeviceGroups = async () => {
    try {
      const response = await fetch('/api/device-groups');
      if (response.ok) {
        const data = await response.json();
        setDeviceGroups(data.deviceGroups || []);
      }
    } catch (err) {
      console.error('Failed to fetch device groups:', err);
    }
  };

  const createSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchedule.name.trim() || !newSchedule.playlistId || !newSchedule.targetId) return;

    try {
      const response = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSchedule),
      });

      if (response.ok) {
        const data = await response.json();
        setSchedules([data.schedule, ...schedules]);
        setNewSchedule({
          name: '',
          playlistId: '',
          rrule: 'FREQ=DAILY',
          startAt: '',
          endAt: '',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          targetType: 'device',
          targetId: '',
        });
        setShowCreateForm(false);
      }
    } catch (err) {
      console.error('Failed to create schedule:', err);
    }
  };

  const deleteSchedule = async (scheduleId: string) => {
    if (!confirm('Are you sure you want to delete this schedule?')) return;

    try {
      const response = await fetch(`/api/schedules/${scheduleId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSchedules(schedules.filter(s => s.id !== scheduleId));
      }
    } catch (err) {
      console.error('Failed to delete schedule:', err);
    }
  };

  const formatRRule = (rrule: string) => {
    if (rrule.includes('FREQ=DAILY')) return 'Daily';
    if (rrule.includes('FREQ=WEEKLY')) return 'Weekly';
    if (rrule.includes('FREQ=MONTHLY')) return 'Monthly';
    return 'Custom';
  };

  const getTargetName = (schedule: Schedule) => {
    if (schedule.targetType === 'device') {
      const device = devices.find(d => d.id === schedule.targetId);
      return device ? `Device: ${device.name}` : 'Unknown Device';
    } else {
      const group = deviceGroups.find(g => g.id === schedule.targetId);
      return group ? `Group: ${group.name}` : 'Unknown Group';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Schedules</h1>
          <p className="text-gray-600">Set up content scheduling rules</p>
        </div>

        {/* Create Schedule Form */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Create New Schedule
              </CardTitle>
              <Button
                onClick={() => setShowCreateForm(!showCreateForm)}
                variant={showCreateForm ? "outline" : "default"}
              >
                <Plus className="h-4 w-4 mr-2" />
                {showCreateForm ? 'Cancel' : 'New Schedule'}
              </Button>
            </div>
          </CardHeader>
          {showCreateForm && (
            <CardContent>
              <form onSubmit={createSchedule} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Schedule Name</label>
                    <Input
                      placeholder="e.g., Morning Menu Display"
                      value={newSchedule.name}
                      onChange={(e) => setNewSchedule({ ...newSchedule, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Playlist</label>
                    <select
                      value={newSchedule.playlistId}
                      onChange={(e) => setNewSchedule({ ...newSchedule, playlistId: e.target.value })}
                      className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md"
                      required
                    >
                      <option value="">Select a playlist</option>
                      {playlists.map((playlist) => (
                        <option key={playlist.id} value={playlist.id}>
                          {playlist.name} ({playlist.items.length} items)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Frequency</label>
                    <select
                      value={newSchedule.rrule}
                      onChange={(e) => setNewSchedule({ ...newSchedule, rrule: e.target.value })}
                      className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="FREQ=DAILY">Daily</option>
                      <option value="FREQ=WEEKLY">Weekly</option>
                      <option value="FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR">Weekdays</option>
                      <option value="FREQ=WEEKLY;BYDAY=SA,SU">Weekends</option>
                      <option value="FREQ=MONTHLY">Monthly</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Start Time</label>
                    <Input
                      type="time"
                      value={newSchedule.startAt}
                      onChange={(e) => setNewSchedule({ ...newSchedule, startAt: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">End Time</label>
                    <Input
                      type="time"
                      value={newSchedule.endAt}
                      onChange={(e) => setNewSchedule({ ...newSchedule, endAt: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Target Type</label>
                    <select
                      value={newSchedule.targetType}
                      onChange={(e) => setNewSchedule({ 
                        ...newSchedule, 
                        targetType: e.target.value as 'device' | 'group',
                        targetId: '' 
                      })}
                      className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="device">Device</option>
                      <option value="group">Device Group</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Target</label>
                    <select
                      value={newSchedule.targetId}
                      onChange={(e) => setNewSchedule({ ...newSchedule, targetId: e.target.value })}
                      className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md"
                      required
                    >
                      <option value="">Select target</option>
                      {newSchedule.targetType === 'device' 
                        ? devices.map((device) => (
                            <option key={device.id} value={device.id}>
                              {device.name} ({device.location})
                            </option>
                          ))
                        : deviceGroups.map((group) => (
                            <option key={group.id} value={group.id}>
                              {group.name}
                            </option>
                          ))
                      }
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Timezone</label>
                    <Input
                      value={newSchedule.timezone}
                      onChange={(e) => setNewSchedule({ ...newSchedule, timezone: e.target.value })}
                      placeholder="e.g., America/New_York"
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full">
                  Create Schedule
                </Button>
              </form>
            </CardContent>
          )}
        </Card>

        {/* Schedules List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {schedules.map((schedule) => (
            <Card key={schedule.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  {schedule.name}
                </CardTitle>
                <CardDescription>
                  {formatRRule(schedule.rrule)} • {schedule.timezone}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Playlist:</span> {schedule.playlist.name}
                  </div>
                  <div>
                    <span className="font-medium">Target:</span> {getTargetName(schedule)}
                  </div>
                  {schedule.startAt && (
                    <div>
                      <span className="font-medium">Time:</span> {schedule.startAt}
                      {schedule.endAt && ` - ${schedule.endAt}`}
                    </div>
                  )}
                  <div>
                    <span className="font-medium">Created:</span>{' '}
                    {new Date(schedule.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => deleteSchedule(schedule.id)}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {schedules.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Calendar className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium mb-2">No schedules yet</h3>
              <p className="text-gray-600 mb-4">
                Create your first schedule to automate content playback
              </p>
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Schedule
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
