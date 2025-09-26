# M6 WebSocket & Commands

## Overview
Implements Milestone 6 (WebSocket & Commands) functionality for the Restaurant Digital Signage Kiosk system, providing real-time communication between admin interface and player devices using Server-Sent Events (SSE) instead of WebSocket for better Next.js compatibility.

## Features Implemented

### ✅ SSE Server & Real-time Communication
- **SSE Endpoint**: `/api/sse/[deviceId]` - Server-Sent Events connection for real-time command delivery
- **Device Authentication**: Bearer token authentication for device connections
- **Connection Management**: Global deviceConnections map for tracking active device connections
- **Auto-reconnection**: Player automatically reconnects if SSE connection drops

### ✅ Command Lifecycle Management
- **Command Creation**: `POST /api/commands` - Admin creates commands for devices
- **Command ACK**: `PATCH /api/commands/[id]/ack` - Device acknowledges command receipt
- **Command Completion**: `PATCH /api/commands/[id]/done` - Device reports completion or error
- **Status Tracking**: Complete lifecycle: `pending → acked → done/error`

### ✅ Command Types Supported
- **reload**: Refresh manifest and restart playback
- **set_playlist_now**: Immediately switch to specified playlist
- **show_message**: Display overlay message with configurable duration
- **reboot**: Restart device (graceful reload for web players)

### ✅ Player Integration
- **SSE Connection**: Player connects to SSE server on startup with device token
- **Command Handlers**: Processes all command types with proper error handling
- **Overlay Messages**: Shows temporary message overlays for show_message commands
- **Automatic ACK/DONE**: Sends acknowledgment and completion status for all commands

### ✅ Admin UI for Device Management
- **Device List**: View all registered devices with status indicators
- **Command Interface**: Send commands to selected devices with payload configuration
- **Real-time Feedback**: Shows command delivery status and device connection state
- **Command History**: Track sent commands and their status

## Technical Implementation

### Why SSE Instead of WebSocket?
- **Next.js Compatibility**: App Router doesn't support traditional WebSocket upgrades
- **Simpler Implementation**: No need for custom server or external WebSocket library
- **Better Error Handling**: Built-in reconnection and error recovery
- **Deployment Friendly**: Works seamlessly with Vercel and other serverless platforms

### Key Files Modified/Created
- `apps/admin/src/lib/auth.ts` - Added `verifyAuth` function for request authentication
- `apps/admin/src/app/api/sse/[deviceId]/route.ts` - SSE server implementation
- `apps/admin/src/app/api/commands/route.ts` - Command creation and management
- `apps/admin/src/app/api/commands/[id]/ack/route.ts` - Command acknowledgment endpoint
- `apps/admin/src/app/api/commands/[id]/done/route.ts` - Command completion endpoint
- `apps/admin/src/app/player/page.tsx` - Updated with SSE connection and command handling
- `apps/admin/src/app/devices/page.tsx` - New admin UI for device management
- `apps/admin/src/app/api/devices/route.ts` - Updated device API with authentication

## Testing Instructions

### Local Development Setup
```bash
# Start development server
cd apps/admin
npm run dev

# Start Docker services (if needed)
docker-compose up -d

# Access Player
http://localhost:3000/player?device_key=demo_device_key_1

# Access Device Management
http://localhost:3000/devices
```

### Testing Command Flow
1. **Open Player**: Navigate to `/player?device_key=demo_device_key_1`
2. **Verify Connection**: Check browser console for "SSE connected" message
3. **Open Device Management**: Navigate to `/devices` in another tab
4. **Select Device**: Click on "Entrance Display" device
5. **Test Commands**:
   - **Show Message**: Enter text and duration, click "Show Message"
   - **Reload**: Click "Reload Content" to refresh manifest
   - **Set Playlist**: Enter playlist ID and click "Set Playlist Now"
   - **Reboot**: Click "Reboot Device" for graceful restart

### Expected Behavior
- Commands should be delivered instantly to connected devices
- Player should display ACK status in browser console
- Overlay messages should appear for show_message commands
- All commands should complete with DONE status

## Security Features
- **Device Token Authentication**: All SSE connections require valid device tokens
- **Admin Authentication**: Command creation requires admin login
- **Request Validation**: All command payloads are validated and sanitized
- **Connection Cleanup**: Automatic cleanup of disconnected device connections

## Performance Considerations
- **Memory Management**: Device connections stored in global map (use Redis in production)
- **Connection Limits**: Automatic cleanup prevents memory leaks
- **Error Recovery**: Robust error handling with automatic reconnection
- **Efficient Delivery**: Commands sent only to active connections

## Production Deployment Notes
- Replace in-memory deviceConnections with Redis for scalability
- Configure proper CORS settings for production domains
- Set up monitoring for SSE connection health
- Implement rate limiting for command creation

---

**Link to Devin run**: https://app.devin.ai/sessions/0f63df6f1c1142aaa14f74bfbf331c51  
**Requested by**: @eddypopa361

## Ready for Review
All M6 functionality is implemented and tested. The SSE-based command system provides reliable real-time communication between admin and player devices with complete command lifecycle management.
