import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  role: z.enum(['admin', 'manager', 'viewer']),
  createdAt: z.date(),
});

export const DeviceSchema = z.object({
  id: z.string(),
  name: z.string(),
  location: z.string().optional(),
  groupId: z.string().optional(),
  status: z.enum(['online', 'offline', 'unknown']),
  lastSeenAt: z.date().optional(),
  appVersion: z.string().optional(),
  deviceKey: z.string(),
  deviceToken: z.string(),
  timezone: z.string(),
  createdAt: z.date(),
});

export const AssetSchema = z.object({
  id: z.string(),
  type: z.enum(['image', 'video', 'html']),
  storageKey: z.string(),
  publicUrl: z.string().url(),
  durationSec: z.number().positive(),
  checksum: z.string(),
  sizeBytes: z.number().positive(),
  createdAt: z.date(),
  createdBy: z.string(),
});

export const CommandSchema = z.object({
  id: z.string(),
  deviceId: z.string(),
  type: z.enum(['reload', 'set_playlist_now', 'show_message', 'reboot']),
  payloadJson: z.string().optional(),
  status: z.enum(['pending', 'acked', 'done', 'error']),
  createdAt: z.date(),
  ackedAt: z.date().optional(),
  doneAt: z.date().optional(),
  errorMsg: z.string().optional(),
});

export const EventSchema = z.object({
  id: z.string(),
  deviceId: z.string(),
  eventType: z.enum(['heartbeat', 'content_start', 'content_end', 'error']),
  assetId: z.string().optional(),
  message: z.string().optional(),
  startedAt: z.date().optional(),
  endedAt: z.date().optional(),
  createdAt: z.date(),
});

export const LoginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const DeviceRegisterRequestSchema = z.object({
  deviceKey: z.string(),
});

export const CommandCreateRequestSchema = z.object({
  deviceId: z.string(),
  type: z.enum(['reload', 'set_playlist_now', 'show_message', 'reboot']),
  payload: z.record(z.string(), z.any()).optional(),
});

export const BatchEventsRequestSchema = z.object({
  events: z.array(z.object({
    eventType: z.enum(['content_start', 'content_end', 'error']),
    assetId: z.string().optional(),
    message: z.string().optional(),
    startedAt: z.string().optional(),
    endedAt: z.string().optional(),
  })).max(100),
});

export const AssetUploadSchema = z.object({
  type: z.enum(['image', 'video', 'html']),
  durationSec: z.number().positive().optional(),
});
