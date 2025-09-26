import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { randomBytes } from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const { deviceKey } = await request.json();

    if (!deviceKey) {
      return NextResponse.json({ error: 'Device key is required' }, { status: 400 });
    }

    const device = await prisma.device.findFirst({
      where: { deviceKey },
    });

    if (!device) {
      return NextResponse.json({ error: 'Invalid device key' }, { status: 401 });
    }

    const deviceToken = randomBytes(32).toString('hex');

    await prisma.device.update({
      where: { id: device.id },
      data: {
        deviceToken,
        lastSeenAt: new Date(),
        status: 'online',
      },
    });

    return NextResponse.json({
      deviceId: device.id,
      deviceToken,
      settings: {
        manifestRefreshSec: 300,
        heartbeatSec: 30,
        timezone: device.timezone,
      },
    });
  } catch (error) {
    console.error('Error registering device:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
