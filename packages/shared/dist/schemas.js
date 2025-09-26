"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsQuerySchema = exports.ScheduleCreateSchema = exports.PlaylistItemCreateSchema = exports.PlaylistCreateSchema = exports.AssetUploadSchema = exports.EventBatchSchema = exports.CommandDoneSchema = exports.CommandAckSchema = exports.CommandCreateSchema = exports.HeartbeatSchema = exports.DeviceRegisterSchema = exports.LoginSchema = exports.TargetTypeSchema = exports.EventTypeSchema = exports.CommandStatusSchema = exports.CommandTypeSchema = exports.AssetTypeSchema = exports.DeviceStatusSchema = exports.UserRoleSchema = void 0;
const zod_1 = require("zod");
exports.UserRoleSchema = zod_1.z.enum(['admin', 'manager', 'viewer']);
exports.DeviceStatusSchema = zod_1.z.enum(['online', 'offline', 'unknown']);
exports.AssetTypeSchema = zod_1.z.enum(['image', 'video', 'html']);
exports.CommandTypeSchema = zod_1.z.enum(['reload', 'set_playlist_now', 'show_message', 'reboot']);
exports.CommandStatusSchema = zod_1.z.enum(['pending', 'acked', 'done', 'error']);
exports.EventTypeSchema = zod_1.z.enum(['heartbeat', 'content_start', 'content_end', 'error']);
exports.TargetTypeSchema = zod_1.z.enum(['device', 'group']);
exports.LoginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
});
exports.DeviceRegisterSchema = zod_1.z.object({
    deviceKey: zod_1.z.string(),
});
exports.HeartbeatSchema = zod_1.z.object({
    appVersion: zod_1.z.string(),
    metrics: zod_1.z.object({
        freeDiskMB: zod_1.z.number().optional(),
        cpuLoadPercent: zod_1.z.number().optional(),
    }).optional(),
});
exports.CommandCreateSchema = zod_1.z.object({
    deviceId: zod_1.z.string(),
    type: exports.CommandTypeSchema,
    payloadJson: zod_1.z.string(),
});
exports.CommandAckSchema = zod_1.z.object({
    commandId: zod_1.z.string(),
});
exports.CommandDoneSchema = zod_1.z.object({
    commandId: zod_1.z.string(),
    errorMsg: zod_1.z.string().optional(),
});
exports.EventBatchSchema = zod_1.z.object({
    events: zod_1.z.array(zod_1.z.object({
        eventType: exports.EventTypeSchema,
        assetId: zod_1.z.string().optional(),
        message: zod_1.z.string().optional(),
        startedAt: zod_1.z.string().optional(),
        endedAt: zod_1.z.string().optional(),
    })),
});
exports.AssetUploadSchema = zod_1.z.object({
    type: exports.AssetTypeSchema,
    durationSec: zod_1.z.number().positive(),
});
exports.PlaylistCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
});
exports.PlaylistItemCreateSchema = zod_1.z.object({
    assetId: zod_1.z.string(),
    orderIndex: zod_1.z.number().int().min(0),
    durationOverrideSec: zod_1.z.number().positive().optional(),
});
exports.ScheduleCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    playlistId: zod_1.z.string(),
    rrule: zod_1.z.string(),
    startAt: zod_1.z.string().optional(),
    endAt: zod_1.z.string().optional(),
    timezone: zod_1.z.string(),
    targetType: exports.TargetTypeSchema,
    targetId: zod_1.z.string(),
});
exports.ReportsQuerySchema = zod_1.z.object({
    from: zod_1.z.string(),
    to: zod_1.z.string(),
    deviceId: zod_1.z.string().optional(),
    assetId: zod_1.z.string().optional(),
});
//# sourceMappingURL=schemas.js.map