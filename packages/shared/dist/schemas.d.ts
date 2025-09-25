import { z } from 'zod';
export declare const UserRoleSchema: z.ZodEnum<["admin", "manager", "viewer"]>;
export declare const DeviceStatusSchema: z.ZodEnum<["online", "offline", "unknown"]>;
export declare const AssetTypeSchema: z.ZodEnum<["image", "video", "html"]>;
export declare const CommandTypeSchema: z.ZodEnum<["reload", "set_playlist_now", "show_message", "reboot"]>;
export declare const CommandStatusSchema: z.ZodEnum<["pending", "acked", "done", "error"]>;
export declare const EventTypeSchema: z.ZodEnum<["heartbeat", "content_start", "content_end", "error"]>;
export declare const TargetTypeSchema: z.ZodEnum<["device", "group"]>;
export declare const LoginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const DeviceRegisterSchema: z.ZodObject<{
    deviceKey: z.ZodString;
}, "strip", z.ZodTypeAny, {
    deviceKey: string;
}, {
    deviceKey: string;
}>;
export declare const HeartbeatSchema: z.ZodObject<{
    appVersion: z.ZodString;
    metrics: z.ZodOptional<z.ZodObject<{
        freeDiskMB: z.ZodOptional<z.ZodNumber>;
        cpuLoadPercent: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        freeDiskMB?: number | undefined;
        cpuLoadPercent?: number | undefined;
    }, {
        freeDiskMB?: number | undefined;
        cpuLoadPercent?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    appVersion: string;
    metrics?: {
        freeDiskMB?: number | undefined;
        cpuLoadPercent?: number | undefined;
    } | undefined;
}, {
    appVersion: string;
    metrics?: {
        freeDiskMB?: number | undefined;
        cpuLoadPercent?: number | undefined;
    } | undefined;
}>;
export declare const CommandCreateSchema: z.ZodObject<{
    deviceId: z.ZodString;
    type: z.ZodEnum<["reload", "set_playlist_now", "show_message", "reboot"]>;
    payloadJson: z.ZodString;
}, "strip", z.ZodTypeAny, {
    type: "reload" | "set_playlist_now" | "show_message" | "reboot";
    deviceId: string;
    payloadJson: string;
}, {
    type: "reload" | "set_playlist_now" | "show_message" | "reboot";
    deviceId: string;
    payloadJson: string;
}>;
export declare const CommandAckSchema: z.ZodObject<{
    commandId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    commandId: string;
}, {
    commandId: string;
}>;
export declare const CommandDoneSchema: z.ZodObject<{
    commandId: z.ZodString;
    errorMsg: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    commandId: string;
    errorMsg?: string | undefined;
}, {
    commandId: string;
    errorMsg?: string | undefined;
}>;
export declare const EventBatchSchema: z.ZodObject<{
    events: z.ZodArray<z.ZodObject<{
        eventType: z.ZodEnum<["heartbeat", "content_start", "content_end", "error"]>;
        assetId: z.ZodOptional<z.ZodString>;
        message: z.ZodOptional<z.ZodString>;
        startedAt: z.ZodOptional<z.ZodString>;
        endedAt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        eventType: "error" | "heartbeat" | "content_start" | "content_end";
        message?: string | undefined;
        assetId?: string | undefined;
        startedAt?: string | undefined;
        endedAt?: string | undefined;
    }, {
        eventType: "error" | "heartbeat" | "content_start" | "content_end";
        message?: string | undefined;
        assetId?: string | undefined;
        startedAt?: string | undefined;
        endedAt?: string | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    events: {
        eventType: "error" | "heartbeat" | "content_start" | "content_end";
        message?: string | undefined;
        assetId?: string | undefined;
        startedAt?: string | undefined;
        endedAt?: string | undefined;
    }[];
}, {
    events: {
        eventType: "error" | "heartbeat" | "content_start" | "content_end";
        message?: string | undefined;
        assetId?: string | undefined;
        startedAt?: string | undefined;
        endedAt?: string | undefined;
    }[];
}>;
export declare const AssetUploadSchema: z.ZodObject<{
    type: z.ZodEnum<["image", "video", "html"]>;
    durationSec: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    type: "image" | "video" | "html";
    durationSec: number;
}, {
    type: "image" | "video" | "html";
    durationSec: number;
}>;
export declare const PlaylistCreateSchema: z.ZodObject<{
    name: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
}, {
    name: string;
}>;
export declare const PlaylistItemCreateSchema: z.ZodObject<{
    assetId: z.ZodString;
    orderIndex: z.ZodNumber;
    durationOverrideSec: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    assetId: string;
    orderIndex: number;
    durationOverrideSec?: number | undefined;
}, {
    assetId: string;
    orderIndex: number;
    durationOverrideSec?: number | undefined;
}>;
export declare const ScheduleCreateSchema: z.ZodObject<{
    name: z.ZodString;
    playlistId: z.ZodString;
    rrule: z.ZodString;
    startAt: z.ZodOptional<z.ZodString>;
    endAt: z.ZodOptional<z.ZodString>;
    timezone: z.ZodString;
    targetType: z.ZodEnum<["device", "group"]>;
    targetId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    playlistId: string;
    rrule: string;
    timezone: string;
    targetType: "device" | "group";
    targetId: string;
    startAt?: string | undefined;
    endAt?: string | undefined;
}, {
    name: string;
    playlistId: string;
    rrule: string;
    timezone: string;
    targetType: "device" | "group";
    targetId: string;
    startAt?: string | undefined;
    endAt?: string | undefined;
}>;
export declare const ReportsQuerySchema: z.ZodObject<{
    from: z.ZodString;
    to: z.ZodString;
    deviceId: z.ZodOptional<z.ZodString>;
    assetId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    from: string;
    to: string;
    deviceId?: string | undefined;
    assetId?: string | undefined;
}, {
    from: string;
    to: string;
    deviceId?: string | undefined;
    assetId?: string | undefined;
}>;
//# sourceMappingURL=schemas.d.ts.map