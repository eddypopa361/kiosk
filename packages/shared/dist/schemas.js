"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssetUploadSchema = exports.BatchEventsRequestSchema = exports.CommandCreateRequestSchema = exports.DeviceRegisterRequestSchema = exports.LoginRequestSchema = exports.EventSchema = exports.CommandSchema = exports.AssetSchema = exports.DeviceSchema = exports.UserSchema = void 0;
const zod_1 = require("zod");
exports.UserSchema = zod_1.z.object({
    id: zod_1.z.string(),
    email: zod_1.z.string().email(),
    role: zod_1.z.enum(['admin', 'manager', 'viewer']),
    createdAt: zod_1.z.date(),
});
exports.DeviceSchema = zod_1.z.object({
    id: zod_1.z.string(),
    name: zod_1.z.string(),
    location: zod_1.z.string().optional(),
    groupId: zod_1.z.string().optional(),
    status: zod_1.z.enum(['online', 'offline', 'unknown']),
    lastSeenAt: zod_1.z.date().optional(),
    appVersion: zod_1.z.string().optional(),
    deviceKey: zod_1.z.string(),
    deviceToken: zod_1.z.string(),
    timezone: zod_1.z.string(),
    createdAt: zod_1.z.date(),
});
exports.AssetSchema = zod_1.z.object({
    id: zod_1.z.string(),
    type: zod_1.z.enum(['image', 'video', 'html']),
    storageKey: zod_1.z.string(),
    publicUrl: zod_1.z.string().url(),
    durationSec: zod_1.z.number().positive(),
    checksum: zod_1.z.string(),
    sizeBytes: zod_1.z.number().positive(),
    createdAt: zod_1.z.date(),
    createdBy: zod_1.z.string(),
});
exports.CommandSchema = zod_1.z.object({
    id: zod_1.z.string(),
    deviceId: zod_1.z.string(),
    type: zod_1.z.enum(['reload', 'set_playlist_now', 'show_message', 'reboot']),
    payloadJson: zod_1.z.string().optional(),
    status: zod_1.z.enum(['pending', 'acked', 'done', 'error']),
    createdAt: zod_1.z.date(),
    ackedAt: zod_1.z.date().optional(),
    doneAt: zod_1.z.date().optional(),
    errorMsg: zod_1.z.string().optional(),
});
exports.EventSchema = zod_1.z.object({
    id: zod_1.z.string(),
    deviceId: zod_1.z.string(),
    eventType: zod_1.z.enum(['heartbeat', 'content_start', 'content_end', 'error']),
    assetId: zod_1.z.string().optional(),
    message: zod_1.z.string().optional(),
    startedAt: zod_1.z.date().optional(),
    endedAt: zod_1.z.date().optional(),
    createdAt: zod_1.z.date(),
});
exports.LoginRequestSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(1),
});
exports.DeviceRegisterRequestSchema = zod_1.z.object({
    deviceKey: zod_1.z.string(),
});
exports.CommandCreateRequestSchema = zod_1.z.object({
    deviceId: zod_1.z.string(),
    type: zod_1.z.enum(['reload', 'set_playlist_now', 'show_message', 'reboot']),
    payload: zod_1.z.record(zod_1.z.string(), zod_1.z.any()).optional(),
});
exports.BatchEventsRequestSchema = zod_1.z.object({
    events: zod_1.z.array(zod_1.z.object({
        eventType: zod_1.z.enum(['content_start', 'content_end', 'error']),
        assetId: zod_1.z.string().optional(),
        message: zod_1.z.string().optional(),
        startedAt: zod_1.z.string().optional(),
        endedAt: zod_1.z.string().optional(),
    })).max(100),
});
exports.AssetUploadSchema = zod_1.z.object({
    type: zod_1.z.enum(['image', 'video', 'html']),
    durationSec: zod_1.z.number().positive().optional(),
});
//# sourceMappingURL=schemas.js.map