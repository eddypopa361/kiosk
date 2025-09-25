# Restaurant Digital Signage Kiosk

A comprehensive digital signage solution with remote control, content scheduling, and reporting capabilities.

## Architecture

- **Admin + API**: Next.js (App Router) with TypeScript, Prisma + Postgres, Supabase Storage
- **Player**: Electron app for kiosk devices
- **Shared**: Common types and schemas

## Quick Start

### Development Setup

1. Clone and install dependencies:
```bash
cd apps/admin
npm install
```

2. Set up database:
```bash
npx prisma migrate dev
npx prisma db seed
```

3. Start development servers:
```bash
# Admin/API (port 3000)
npm run dev

# Player (separate terminal)
cd ../player
npm install
npm run dev
```

### Docker Development

```bash
docker-compose up -d
```

## Project Structure

```
kiosk/
├── apps/
│   ├── admin/          # Next.js Admin UI + API routes
│   └── player/         # Electron Player app
├── packages/
│   └── shared/         # Shared types and schemas
├── infra/
│   ├── docker-compose.yml
│   ├── dev.Dockerfile
│   └── player.Dockerfile
└── README.md
```

## Features

- ✅ Remote device control (reload, set playlist, show message, reboot)
- ✅ Content scheduling with RRULE and timezone support
- ✅ Comprehensive reporting (playtime, uptime, errors)
- ✅ Offline fallback support
- ✅ Real-time WebSocket commands
- ✅ Secure device authentication
- ✅ Asset management with signed URLs

## Device Registration

1. In Admin UI, go to Devices → Register New Device
2. Copy the generated device key
3. Install player app on device with: `/player?device_key=YOUR_KEY`
4. Device will auto-register and appear online

## Autostart Scripts

### Linux (systemd)
```bash
sudo cp scripts/kiosk-player.service /etc/systemd/system/
sudo systemctl enable kiosk-player
sudo systemctl start kiosk-player
```

### Windows (Task Scheduler)
Import `scripts/kiosk-player.xml` into Task Scheduler

## Environment Variables

### Admin (.env.local)
```
DATABASE_URL="postgresql://..."
SUPABASE_URL="..."
SUPABASE_ANON_KEY="..."
SUPABASE_SERVICE_KEY="..."
JWT_SECRET="..."
REDIS_URL="..." # optional
```

### Player (.env)
```
ADMIN_API_URL="https://your-admin-domain.com"
DEVICE_KEY="..." # from registration
```

## API Documentation

Key endpoints:
- `POST /api/auth/login` - Admin authentication
- `GET /api/devices/:id/manifest` - Device manifest
- `POST /api/commands` - Send device commands
- `WS /api/ws` - Real-time communication

## Contributing

1. Follow existing code patterns
2. Run tests: `npm test`
3. Lint: `npm run lint`
4. Type check: `npm run type-check`

## License

MIT
