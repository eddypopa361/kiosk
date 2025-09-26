import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ deviceId: string }> }
) {
  try {
    const { deviceId } = await params;
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const deviceToken = authHeader.substring(7);
    const { appVersion, metrics } = await request.json();

    const device = await prisma.device.findFirst({
      where: {
        id: deviceId,
        deviceToken: deviceToken,
      },
    });

    if (!device) {
      return NextResponse.json({ error: 'Device not found or invalid token' }, { status: 401 });
    }

    await prisma.device.update({
      where: { id: device.id },
      data: {
        lastSeenAt: new Date(),
        status: 'online',
        appVersion: appVersion || device.appVersion,
      },
    });

    await prisma.event.create({
      data: {
        deviceId: device.id,
        eventType: 'heartbeat',
        message: JSON.stringify(metrics || {}),
        createdAt: new Date(),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing heartbeat:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
