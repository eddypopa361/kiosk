'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Play, Edit, Trash2, GripVertical } from 'lucide-react';
import { formatDuration } from '@/lib/utils';

interface Asset {
  id: string;
  type: 'image' | 'video' | 'html';
  storageKey: string;
  publicUrl: string;
  durationSec: number;
  checksum: string;
  sizeBytes: number;
  createdAt: string;
}

interface PlaylistItem {
  id: string;
  orderIndex: number;
  durationOverrideSec?: number;
  asset: Asset;
}

interface Playlist {
  id: string;
  name: string;
  createdAt: string;
  items: PlaylistItem[];
}

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [draggedItem, setDraggedItem] = useState<PlaylistItem | null>(null);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (!response.ok) {
          router.push('/login');
          return;
        }
        await Promise.all([fetchPlaylists(), fetchAssets()]);
      } catch (err) {
        router.push('/login');
      }
    };

    checkAuth();
  }, [router]);

  const fetchPlaylists = async () => {
    try {
      const response = await fetch('/api/playlists');
      if (response.ok) {
        const data = await response.json();
        setPlaylists(data.playlists);
      }
    } catch (err) {
      console.error('Failed to fetch playlists:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssets = async () => {
    try {
      const response = await fetch('/api/assets');
      if (response.ok) {
        const data = await response.json();
        setAssets(data.assets);
      }
    } catch (err) {
      console.error('Failed to fetch assets:', err);
    }
  };

  const createPlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;

    try {
      const response = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newPlaylistName }),
      });

      if (response.ok) {
        const data = await response.json();
        setPlaylists([data.playlist, ...playlists]);
        setNewPlaylistName('');
        setShowCreateForm(false);
      }
    } catch (err) {
      console.error('Failed to create playlist:', err);
    }
  };

  const deletePlaylist = async (playlistId: string) => {
    if (!confirm('Are you sure you want to delete this playlist?')) return;

    try {
      const response = await fetch(`/api/playlists/${playlistId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setPlaylists(playlists.filter(p => p.id !== playlistId));
        if (selectedPlaylist?.id === playlistId) {
          setSelectedPlaylist(null);
        }
      }
    } catch (err) {
      console.error('Failed to delete playlist:', err);
    }
  };

  const addAssetToPlaylist = async (assetId: string) => {
    if (!selectedPlaylist) return;

    try {
      const response = await fetch(`/api/playlists/${selectedPlaylist.id}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assetId }),
      });

      if (response.ok) {
        await fetchPlaylists();
        const updatedPlaylist = playlists.find(p => p.id === selectedPlaylist.id);
        if (updatedPlaylist) {
          setSelectedPlaylist(updatedPlaylist);
        }
      }
    } catch (err) {
      console.error('Failed to add asset to playlist:', err);
    }
  };

  const updatePlaylistOrder = async (items: PlaylistItem[]) => {
    if (!selectedPlaylist) return;

    try {
      const response = await fetch(`/api/playlists/${selectedPlaylist.id}/items`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedPlaylist(data.playlist);
        setPlaylists(playlists.map(p => p.id === data.playlist.id ? data.playlist : p));
      }
    } catch (err) {
      console.error('Failed to update playlist order:', err);
    }
  };

  const handleDragStart = (item: PlaylistItem) => {
    setDraggedItem(item);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetItem: PlaylistItem) => {
    e.preventDefault();
    if (!draggedItem || !selectedPlaylist) return;

    const items = [...selectedPlaylist.items];
    const draggedIndex = items.findIndex(item => item.id === draggedItem.id);
    const targetIndex = items.findIndex(item => item.id === targetItem.id);

    items.splice(draggedIndex, 1);
    items.splice(targetIndex, 0, draggedItem);

    updatePlaylistOrder(items);
    setDraggedItem(null);
  };

  const getTotalDuration = (playlist: Playlist) => {
    return playlist.items.reduce((total, item) => {
      return total + (item.durationOverrideSec || item.asset.durationSec);
    }, 0);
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
          <h1 className="text-3xl font-bold">Playlists</h1>
          <p className="text-gray-600">Create and manage content playlists</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Playlists List */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Playlists</CardTitle>
                  <Button
                    size="sm"
                    onClick={() => setShowCreateForm(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {showCreateForm && (
                  <form onSubmit={createPlaylist} className="mb-4 p-4 border rounded">
                    <Input
                      placeholder="Playlist name"
                      value={newPlaylistName}
                      onChange={(e) => setNewPlaylistName(e.target.value)}
                      className="mb-2"
                    />
                    <div className="flex gap-2">
                      <Button type="submit" size="sm">Create</Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowCreateForm(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {playlists.map((playlist) => (
                    <div
                      key={playlist.id}
                      className={`p-3 border rounded cursor-pointer transition-colors ${
                        selectedPlaylist?.id === playlist.id
                          ? 'bg-blue-50 border-blue-200'
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedPlaylist(playlist)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium">{playlist.name}</h3>
                          <p className="text-sm text-gray-600">
                            {playlist.items.length} items • {formatDuration(getTotalDuration(playlist))}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              deletePlaylist(playlist.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {playlists.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Play className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No playlists yet</p>
                    <p className="text-sm">Create your first playlist to get started</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Playlist Editor */}
          <div className="lg:col-span-2">
            {selectedPlaylist ? (
              <Card>
                <CardHeader>
                  <CardTitle>{selectedPlaylist.name}</CardTitle>
                  <CardDescription>
                    {selectedPlaylist.items.length} items • Total duration: {formatDuration(getTotalDuration(selectedPlaylist))}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedPlaylist.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 p-4 border rounded bg-white"
                        draggable
                        onDragStart={() => handleDragStart(item)}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, item)}
                      >
                        <GripVertical className="h-5 w-5 text-gray-400 cursor-move" />
                        <div className="flex-1">
                          <h4 className="font-medium">{item.asset.type.toUpperCase()}</h4>
                          <p className="text-sm text-gray-600">
                            Duration: {formatDuration(item.durationOverrideSec || item.asset.durationSec)}
                          </p>
                        </div>
                        <div className="text-sm text-gray-500">
                          #{item.orderIndex}
                        </div>
                      </div>
                    ))}

                    {selectedPlaylist.items.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <p>No items in this playlist</p>
                        <p className="text-sm">Add assets from the library below</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Play className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium mb-2">Select a playlist</h3>
                  <p className="text-gray-600">
                    Choose a playlist from the left to edit its contents
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Asset Library */}
            {selectedPlaylist && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Asset Library</CardTitle>
                  <CardDescription>
                    Click on assets to add them to the selected playlist
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {assets.map((asset) => (
                      <div
                        key={asset.id}
                        className="p-4 border rounded cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => addAssetToPlaylist(asset.id)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                            {asset.type === 'image' && '🖼️'}
                            {asset.type === 'video' && '🎥'}
                            {asset.type === 'html' && '📄'}
                          </div>
                          <div>
                            <h4 className="font-medium">{asset.type.toUpperCase()}</h4>
                            <p className="text-sm text-gray-600">
                              {formatDuration(asset.durationSec)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {assets.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <p>No assets available</p>
                      <p className="text-sm">
                        <Button
                          variant="outline"
                          onClick={() => router.push('/assets')}
                        >
                          Upload assets first
                        </Button>
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
