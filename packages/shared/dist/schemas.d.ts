import { z } from 'zod';
export declare const UserSchema: z.ZodObject<{
    id: z.ZodString;
    email: z.ZodString;
    role: z.ZodEnum<["admin", "manager", "viewer"]>;
    createdAt: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    id: string;
    email: string;
    role: "admin" | "manager" | "viewer";
    createdAt: Date;
}, {
    id: string;
    email: string;
    role: "admin" | "manager" | "viewer";
    createdAt: Date;
}>;
export declare const DeviceSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    location: z.ZodOptional<z.ZodString>;
    groupId: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<["online", "offline", "unknown"]>;
    lastSeenAt: z.ZodOptional<z.ZodDate>;
    appVersion: z.ZodOptional<z.ZodString>;
    deviceKey: z.ZodString;
    deviceToken: z.ZodString;
    timezone: z.ZodString;
    createdAt: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    id: string;
    status: "online" | "offline" | "unknown";
    createdAt: Date;
    name: string;
    deviceKey: string;
    deviceToken: string;
    timezone: string;
    location?: string | undefined;
    groupId?: string | undefined;
    lastSeenAt?: Date | undefined;
    appVersion?: string | undefined;
}, {
    id: string;
    status: "online" | "offline" | "unknown";
    createdAt: Date;
    name: string;
    deviceKey: string;
    deviceToken: string;
    timezone: string;
    location?: string | undefined;
    groupId?: string | undefined;
    lastSeenAt?: Date | undefined;
    appVersion?: string | undefined;
}>;
export declare const AssetSchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<["image", "video", "html"]>;
    storageKey: z.ZodString;
    publicUrl: z.ZodString;
    durationSec: z.ZodNumber;
    checksum: z.ZodString;
    sizeBytes: z.ZodNumber;
    createdAt: z.ZodDate;
    createdBy: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "image" | "video" | "html";
    createdAt: Date;
    storageKey: string;
    publicUrl: string;
    durationSec: number;
    checksum: string;
    sizeBytes: number;
    createdBy: string;
}, {
    id: string;
    type: "image" | "video" | "html";
    createdAt: Date;
    storageKey: string;
    publicUrl: string;
    durationSec: number;
    checksum: string;
    sizeBytes: number;
    createdBy: string;
}>;
export declare const CommandSchema: z.ZodObject<{
    id: z.ZodString;
    deviceId: z.ZodString;
    type: z.ZodEnum<["reload", "set_playlist_now", "show_message", "reboot"]>;
    payloadJson: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<["pending", "acked", "done", "error"]>;
    createdAt: z.ZodDate;
    ackedAt: z.ZodOptional<z.ZodDate>;
    doneAt: z.ZodOptional<z.ZodDate>;
    errorMsg: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    status: "pending" | "acked" | "done" | "error";
    type: "reload" | "set_playlist_now" | "show_message" | "reboot";
    createdAt: Date;
    deviceId: string;
    payloadJson?: string | undefined;
    ackedAt?: Date | undefined;
    doneAt?: Date | undefined;
    errorMsg?: string | undefined;
}, {
    id: string;
    status: "pending" | "acked" | "done" | "error";
    type: "reload" | "set_playlist_now" | "show_message" | "reboot";
    createdAt: Date;
    deviceId: string;
    payloadJson?: string | undefined;
    ackedAt?: Date | undefined;
    doneAt?: Date | undefined;
    errorMsg?: string | undefined;
}>;
export declare const EventSchema: z.ZodObject<{
    id: z.ZodString;
    deviceId: z.ZodString;
    eventType: z.ZodEnum<["heartbeat", "content_start", "content_end", "error"]>;
    assetId: z.ZodOptional<z.ZodString>;
    message: z.ZodOptional<z.ZodString>;
    startedAt: z.ZodOptional<z.ZodDate>;
    endedAt: z.ZodOptional<z.ZodDate>;
    createdAt: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    deviceId: string;
    eventType: "error" | "heartbeat" | "content_start" | "content_end";
    message?: string | undefined;
    assetId?: string | undefined;
    startedAt?: Date | undefined;
    endedAt?: Date | undefined;
}, {
    id: string;
    createdAt: Date;
    deviceId: string;
    eventType: "error" | "heartbeat" | "content_start" | "content_end";
    message?: string | undefined;
    assetId?: string | undefined;
    startedAt?: Date | undefined;
    endedAt?: Date | undefined;
}>;
export declare const LoginRequestSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const DeviceRegisterRequestSchema: z.ZodObject<{
    deviceKey: z.ZodString;
}, "strip", z.ZodTypeAny, {
    deviceKey: string;
}, {
    deviceKey: string;
}>;
export declare const CommandCreateRequestSchema: z.ZodObject<{
    deviceId: z.ZodString;
    type: z.ZodEnum<["reload", "set_playlist_now", "show_message", "reboot"]>;
    payload: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    type: "reload" | "set_playlist_now" | "show_message" | "reboot";
    deviceId: string;
    payload?: Record<string, any> | undefined;
}, {
    type: "reload" | "set_playlist_now" | "show_message" | "reboot";
    deviceId: string;
    payload?: Record<string, any> | undefined;
}>;
export declare const BatchEventsRequestSchema: z.ZodObject<{
    events: z.ZodArray<z.ZodObject<{
        eventType: z.ZodEnum<["content_start", "content_end", "error"]>;
        assetId: z.ZodOptional<z.ZodString>;
        message: z.ZodOptional<z.ZodString>;
        startedAt: z.ZodOptional<z.ZodString>;
        endedAt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        eventType: "error" | "content_start" | "content_end";
        message?: string | undefined;
        assetId?: string | undefined;
        startedAt?: string | undefined;
        endedAt?: string | undefined;
    }, {
        eventType: "error" | "content_start" | "content_end";
        message?: string | undefined;
        assetId?: string | undefined;
        startedAt?: string | undefined;
        endedAt?: string | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    events: {
        eventType: "error" | "content_start" | "content_end";
        message?: string | undefined;
        assetId?: string | undefined;
        startedAt?: string | undefined;
        endedAt?: string | undefined;
    }[];
}, {
    events: {
        eventType: "error" | "content_start" | "content_end";
        message?: string | undefined;
        assetId?: string | undefined;
        startedAt?: string | undefined;
        endedAt?: string | undefined;
    }[];
}>;
export declare const AssetUploadSchema: z.ZodObject<{
    type: z.ZodEnum<["image", "video", "html"]>;
    durationSec: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    type: "image" | "video" | "html";
    durationSec?: number | undefined;
}, {
    type: "image" | "video" | "html";
    durationSec?: number | undefined;
}>;
//# sourceMappingURL=schemas.d.ts.map