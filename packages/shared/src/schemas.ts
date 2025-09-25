import { z } from 'zod';

export const UserRoleSchema = z.enum(['admin', 'manager', 'viewer']);

export const DeviceStatusSchema = z.enum(['online', 'offline', 'unknown']);

export const AssetTypeSchema = z.enum(['image', 'video', 'html']);

export const CommandTypeSchema = z.enum(['reload', 'set_playlist_now', 'show_message', 'reboot']);

export const CommandStatusSchema = z.enum(['pending', 'acked', 'done', 'error']);

export const EventTypeSchema = z.enum(['heartbeat', 'content_start', 'content_end', 'error']);

export const TargetTypeSchema = z.enum(['device', 'group']);

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const DeviceRegisterSchema = z.object({
  deviceKey: z.string(),
});

export const HeartbeatSchema = z.object({
  appVersion: z.string(),
  metrics: z.object({
    freeDiskMB: z.number().optional(),
    cpuLoadPercent: z.number().optional(),
  }).optional(),
});

export const CommandCreateSchema = z.object({
  deviceId: z.string(),
  type: CommandTypeSchema,
  payloadJson: z.string(),
});

export const CommandAckSchema = z.object({
  commandId: z.string(),
});

export const CommandDoneSchema = z.object({
  commandId: z.string(),
  errorMsg: z.string().optional(),
});

export const EventBatchSchema = z.object({
  events: z.array(z.object({
    eventType: EventTypeSchema,
    assetId: z.string().optional(),
    message: z.string().optional(),
    startedAt: z.string().optional(),
    endedAt: z.string().optional(),
  })),
});

export const AssetUploadSchema = z.object({
  type: AssetTypeSchema,
  durationSec: z.number().positive(),
});

export const PlaylistCreateSchema = z.object({
  name: z.string().min(1),
});

export const PlaylistItemCreateSchema = z.object({
  assetId: z.string(),
  orderIndex: z.number().int().min(0),
  durationOverrideSec: z.number().positive().optional(),
});

export const ScheduleCreateSchema = z.object({
  name: z.string().min(1),
  playlistId: z.string(),
  rrule: z.string(),
  startAt: z.string().optional(),
  endAt: z.string().optional(),
  timezone: z.string(),
  targetType: TargetTypeSchema,
  targetId: z.string(),
});

export const ReportsQuerySchema = z.object({
  from: z.string(),
  to: z.string(),
  deviceId: z.string().optional(),
  assetId: z.string().optional(),
});
