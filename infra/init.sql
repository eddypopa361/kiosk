CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE INDEX IF NOT EXISTS idx_device_last_seen_at ON "Device"("lastSeenAt");
CREATE INDEX IF NOT EXISTS idx_event_created_at ON "Event"("createdAt");
CREATE INDEX IF NOT EXISTS idx_event_device_id ON "Event"("deviceId");
CREATE INDEX IF NOT EXISTS idx_schedule_target ON "Schedule"("targetType", "targetId");
CREATE INDEX IF NOT EXISTS idx_command_device_id ON "Command"("deviceId");
CREATE INDEX IF NOT EXISTS idx_command_status ON "Command"("status");
