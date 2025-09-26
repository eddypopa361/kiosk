export interface User {
    id: string;
    email: string;
    role: 'admin' | 'manager' | 'viewer';
    createdAt: Date;
}
export interface Device {
    id: string;
    name: string;
    location?: string;
    groupId?: string;
    status: 'online' | 'offline' | 'unknown';
    lastSeenAt?: Date;
    appVersion?: string;
    deviceKey: string;
    deviceToken: string;
    timezone: string;
    createdAt: Date;
}
export interface Asset {
    id: string;
    type: 'image' | 'video' | 'html';
    storageKey: string;
    publicUrl: string;
    durationSec: number;
    checksum: string;
    sizeBytes: number;
    createdAt: Date;
    createdBy: string;
}
export interface Playlist {
    id: string;
    name: string;
    createdAt: Date;
    items?: PlaylistItem[];
}
export interface PlaylistItem {
    id: string;
    playlistId: string;
    assetId: string;
    orderIndex: number;
    durationOverrideSec?: number;
    asset?: Asset;
}
export interface Schedule {
    id: string;
    name: string;
    playlistId: string;
    rrule: string;
    startAt?: Date;
    endAt?: Date;
    timezone: string;
    targetType: 'device' | 'group';
    targetId: string;
    createdAt: Date;
}
export interface Command {
    id: string;
    deviceId: string;
    type: 'reload' | 'set_playlist_now' | 'show_message' | 'reboot';
    payloadJson?: string;
    status: 'pending' | 'acked' | 'done' | 'error';
    createdAt: Date;
    ackedAt?: Date;
    doneAt?: Date;
    errorMsg?: string;
}
export interface Event {
    id: string;
    deviceId: string;
    eventType: 'heartbeat' | 'content_start' | 'content_end' | 'error';
    assetId?: string;
    message?: string;
    startedAt?: Date;
    endedAt?: Date;
    createdAt: Date;
}
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}
export interface ManifestItem {
    assetId: string;
    type: 'image' | 'video' | 'html';
    url: string;
    durationSec: number;
    checksum: string;
}
export interface ManifestPlaylist {
    playlistId: string;
    items: ManifestItem[];
}
export interface ManifestTimeline {
    from: string;
    to: string;
    playlistId: string;
}
export interface DeviceManifest {
    deviceId: string;
    generatedAt: string;
    validForSec: number;
    playlists: ManifestPlaylist[];
    timeline: ManifestTimeline[];
    fallback: ManifestPlaylist;
    constraints: {
        maxBitrateKbps: number;
        maxWidth: number;
        retryBackoffSec: number[];
    };
}
//# sourceMappingURL=types.d.ts.map