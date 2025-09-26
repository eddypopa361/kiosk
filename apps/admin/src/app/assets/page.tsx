'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Upload, Image, Video, FileText } from 'lucide-react';
import { formatBytes, formatDuration } from '@/lib/utils';

interface Asset {
  id: string;
  type: 'image' | 'video' | 'html';
  storageKey: string;
  publicUrl: string;
  durationSec: number;
  checksum: string;
  sizeBytes: number;
  createdAt: string;
  creator: {
    email: string;
  };
}

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadType, setUploadType] = useState<'image' | 'video' | 'html'>('image');
  const [uploadDuration, setUploadDuration] = useState<number>(10);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (!response.ok) {
          router.push('/login');
          return;
        }
        await fetchAssets();
      } catch (err) {
        router.push('/login');
      }
    };

    checkAuth();
  }, [router]);

  const fetchAssets = async () => {
    try {
      const response = await fetch('/api/assets');
      if (response.ok) {
        const data = await response.json();
        setAssets(data.assets);
      }
    } catch (err) {
      console.error('Failed to fetch assets:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('type', uploadType);
      formData.append('durationSec', uploadDuration.toString());

      const response = await fetch('/api/assets/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        setUploadFile(null);
        setUploadDuration(10);
        await fetchAssets();
      } else {
        const data = await response.json();
        alert(data.error || 'Upload failed');
      }
    } catch (err) {
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const getAssetIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <Image className="h-5 w-5" />;
      case 'video':
        return <Video className="h-5 w-5" />;
      case 'html':
        return <FileText className="h-5 w-5" />;
      default:
        return <FileText className="h-5 w-5" />;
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
          <h1 className="text-3xl font-bold">Assets</h1>
          <p className="text-gray-600">Manage your media files and content</p>
        </div>

        {/* Upload Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload New Asset
            </CardTitle>
            <CardDescription>
              Upload images, videos, or HTML content for your playlists
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">File</label>
                  <Input
                    type="file"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    accept="image/*,video/*,.html,.zip"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Type</label>
                  <select
                    value={uploadType}
                    onChange={(e) => setUploadType(e.target.value as any)}
                    className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                    <option value="html">HTML</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Duration (seconds)
                  </label>
                  <Input
                    type="number"
                    value={uploadDuration}
                    onChange={(e) => setUploadDuration(parseInt(e.target.value))}
                    min="1"
                    required
                  />
                </div>
              </div>
              <Button type="submit" disabled={!uploadFile || uploading}>
                {uploading ? 'Uploading...' : 'Upload Asset'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Assets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assets.map((asset) => (
            <Card key={asset.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  {getAssetIcon(asset.type)}
                  {asset.type.toUpperCase()}
                </CardTitle>
                <CardDescription>
                  {formatBytes(asset.sizeBytes)} • {formatDuration(asset.durationSec)}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Created by:</span> {asset.creator.email}
                  </div>
                  <div>
                    <span className="font-medium">Created:</span>{' '}
                    {new Date(asset.createdAt).toLocaleDateString()}
                  </div>
                  <div>
                    <span className="font-medium">Checksum:</span>{' '}
                    <code className="text-xs">{asset.checksum.substring(0, 8)}...</code>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open(asset.publicUrl, '_blank')}
                  >
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      try {
                        const response = await fetch(`/api/assets/${asset.id}/signed-url`);
                        if (response.ok) {
                          const data = await response.json();
                          window.open(data.signedUrl, '_blank');
                        }
                      } catch (err) {
                        console.error('Failed to get signed URL:', err);
                      }
                    }}
                  >
                    Download
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {assets.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium mb-2">No assets yet</h3>
              <p className="text-gray-600 mb-4">
                Upload your first asset to get started with creating playlists
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
