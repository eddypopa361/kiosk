# Restaurant Digital Signage Kiosk

A comprehensive digital signage system for restaurants with remote device management, content scheduling, and real-time reporting.

## Architecture

- **Admin + API**: Next.js (App Router) with TypeScript, Prisma + PostgreSQL, SSE for real-time commands
- **Player**: Web-based player (Electron-ready) with offline fallback and automatic content cycling
- **Storage**: Local file storage with signed URLs for media assets
- **Real-time**: Server-Sent Events (SSE) for live command delivery to devices

## Features

### ✅ Completed Milestones

- **M1**: Monorepo structure, Prisma schema, authentication system
- **M2**: Asset upload with checksum validation and signed URLs
- **M3**: Playlist management with drag-and-drop UI and RRULE scheduling
- **M4**: Manifest API with timeline resolution and fallback playlists
- **M5**: Web-based Player with device registration and basic playback
- **M6**: Real-time commands via SSE (reload, set_playlist_now, show_message, reboot)
- **M7**: Events & Reports - batch events API, enhanced heartbeat with system metrics, reports UI with charts and CSV export
- **M8**: Offline & watchdog - enhanced fallback handling, crash recovery, exponential backoff retry logic

### 🚧 In Progress

- **M9**: Tests & Demo - E2E testing script, comprehensive documentation
- **M10**: Packaging - Docker configuration, Electron builds for Windows/Linux

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis (optional, for pub/sub)

### Development Setup

1. **Clone and install dependencies**:
```bash
git clone https://github.com/eddypopa361/kiosk.git
cd kiosk
npm install
cd apps/admin && npm install
```

2. **Database setup**:
```bash
# Start PostgreSQL and Redis (using Docker)
docker-compose up -d

# Run migrations and seed data
cd apps/admin
npx prisma migrate dev
npx prisma db seed
```

3. **Environment configuration**:
```bash
# Copy and configure environment variables
cp apps/admin/.env.example apps/admin/.env.local

# Update DATABASE_URL and other settings in .env.local
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/kiosk?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
```

4. **Start development server**:
```bash
cd apps/admin
npm run dev
```

5. **Access the application**:
- Admin UI: http://localhost:3000
- Player: http://localhost:3000/player?device_key=demo_device_key_1

### Demo Credentials

- **Admin Login**: admin@restaurant.com / admin123
- **Demo Device Keys**: demo_device_key_1, demo_device_key_2

## Testing

### E2E Testing

Run the comprehensive E2E test suite:

```bash
# Ensure development server is running
npm run dev

# Run E2E tests (in separate terminal)
node test-e2e.js
```

The E2E test validates:
- Asset upload and management
- Playlist creation and scheduling
- Device registration and manifest generation
- Command delivery system (show_message, reload, etc.)
- Heartbeat and event tracking
- Reports generation and CSV export
- Offline behavior simulation

### Manual Testing

1. **Admin Interface**:
   - Login at http://localhost:3000
   - Upload assets, create playlists, set schedules
   - Register devices and send commands
   - View reports and export CSV data

2. **Player Interface**:
   - Access player at http://localhost:3000/player?device_key=demo_device_key_1
   - Verify content cycling and command reception
   - Test offline behavior by disconnecting network

## API Documentation

### Authentication

- **Admin**: JWT tokens via httpOnly cookies
- **Devices**: Device-specific tokens for API access

### Key Endpoints

#### Authentication
- `POST /api/auth/login` - Admin authentication
- `GET /api/auth/me` - Get current user info

#### Device Management
- `POST /api/devices/register` - Device registration
- `GET /api/devices/:id/manifest` - Content manifest for devices
- `POST /api/devices/:id/heartbeat` - Device status updates
- `GET /api/devices` - List all devices (admin)

#### Content Management
- `POST /api/assets/upload` - Upload media assets
- `GET /api/assets` - List assets
- `POST /api/playlists` - Create playlists
- `POST /api/playlists/:id/items` - Add items to playlist
- `POST /api/schedules` - Create content schedules

#### Commands & Events
- `POST /api/commands` - Send commands to devices
- `GET /api/sse/:deviceId` - Server-Sent Events for real-time commands
- `POST /api/events/batch` - Batch event submission from devices

#### Reports
- `GET /api/reports/usage` - Asset usage analytics
- `GET /api/reports/uptime` - Device uptime analytics  
- `GET /api/reports/errors` - Error analytics
- Add `?format=csv` to any report endpoint for CSV export

## Environment Variables

### Required Variables

```bash
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/kiosk?schema=public"

# JWT Secret
JWT_SECRET="your-super-secret-jwt-key-change-in-production"

# Optional: Redis for pub/sub
REDIS_URL="redis://localhost:6379"

# Optional: Supabase for cloud storage
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_KEY="your-service-key"
```

## Device Registration & Autostart

### Device Registration

1. **Generate Device Key**: Create device in admin interface
2. **Register Device**: Use device key to register and get token
3. **Configure Player**: Set device key in player configuration

### Autostart Scripts

#### Linux (systemd)

Create `/etc/systemd/system/kiosk-player.service`:

```ini
[Unit]
Description=Kiosk Digital Signage Player
After=network.target

[Service]
Type=simple
User=kiosk
WorkingDirectory=/opt/kiosk-player
ExecStart=/usr/bin/chromium-browser --kiosk --no-sandbox --disable-web-security --disable-features=TranslateUI --disable-extensions --disable-plugins --disable-popup-blocking http://localhost:3000/player?device_key=YOUR_DEVICE_KEY
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable kiosk-player
sudo systemctl start kiosk-player
```

#### Windows (Task Scheduler)

1. Open Task Scheduler
2. Create Basic Task: "Kiosk Player"
3. Trigger: At startup
4. Action: Start program
5. Program: `chrome.exe`
6. Arguments: `--kiosk --no-sandbox http://localhost:3000/player?device_key=YOUR_DEVICE_KEY`

## Project Structure

```
kiosk/
├── apps/
│   ├── admin/              # Next.js Admin UI + API
│   │   ├── src/
│   │   │   ├── app/        # App Router pages and API routes
│   │   │   ├── components/ # Reusable UI components
│   │   │   └── lib/        # Utilities and configurations
│   │   ├── prisma/         # Database schema and migrations
│   │   └── public/         # Static assets and uploads
│   └── player/             # Electron Player (future)
├── packages/
│   └── shared/             # Shared types and schemas
├── infra/
│   ├── docker-compose.yml  # Development environment
│   └── *.Dockerfile        # Container configurations
├── test-e2e.js            # End-to-end testing script
└── README.md
```

## Development Workflow

1. **Feature Development**: Create feature branches from `main`
2. **Testing**: Run local tests and E2E validation
3. **Pull Requests**: Create PRs with comprehensive descriptions
4. **CI/CD**: Automated linting, type checking, and tests

## Deployment

### Docker (Recommended)

```bash
# Development environment
docker-compose up --build

# Production deployment
docker-compose -f docker-compose.prod.yml up --build
```

### Manual Deployment

```bash
# Install dependencies
npm install
cd apps/admin && npm install

# Build the application
npm run build

# Run database migrations
npx prisma migrate deploy

# Start production server
npm start
```

### Environment-Specific Configurations

#### Development
- Hot reload enabled
- Debug logging
- Local file storage
- SQLite/PostgreSQL database

#### Production
- Optimized builds
- Error logging only
- Cloud storage (optional)
- PostgreSQL database
- Redis for caching

## Troubleshooting

### Common Issues

1. **Database Connection Errors**:
   - Verify PostgreSQL is running
   - Check DATABASE_URL in .env.local
   - Run `npx prisma migrate dev`

2. **Asset Upload Failures**:
   - Check file permissions in `public/uploads/`
   - Verify storage configuration
   - Check file size limits

3. **Player Not Loading Content**:
   - Verify device registration
   - Check device token validity
   - Ensure manifest API is accessible

4. **Commands Not Delivered**:
   - Check SSE connection in browser dev tools
   - Verify device is online and connected
   - Check command status in admin interface

### Debug Mode

Enable debug logging:
```bash
DEBUG=kiosk:* npm run dev
```

## Performance Considerations

- **Asset Optimization**: Compress images and videos before upload
- **Database Indexing**: Indexes on frequently queried fields
- **Caching**: Redis for session and manifest caching
- **CDN**: Use CDN for asset delivery in production
- **Monitoring**: Implement health checks and monitoring

## Security

- **Authentication**: JWT tokens with httpOnly cookies
- **Authorization**: Role-based access control
- **File Upload**: Validate file types and sizes
- **API Security**: Rate limiting and input validation
- **Device Security**: Unique device tokens with rotation

## Contributing

1. Follow the existing code patterns and conventions
2. Add tests for new functionality
3. Update documentation for API changes
4. Ensure all CI checks pass before merging
5. Run E2E tests before submitting PRs

## License

MIT License - see LICENSE file for details
