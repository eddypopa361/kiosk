import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const devices = await prisma.device.findMany({
      include: {
        group: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ devices });
  } catch (error) {
    console.error('Error fetching devices:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, location, groupId } = await request.json();

    if (!name || !location) {
      return NextResponse.json({ error: 'Name and location are required' }, { status: 400 });
    }

    const deviceKey = `device_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    const deviceToken = `token_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

    const device = await prisma.device.create({
      data: {
        name,
        location,
        groupId: groupId || null,
        deviceKey,
        deviceToken,
        status: 'offline',
        timezone: 'UTC',
      },
    });

    return NextResponse.json({
      device: {
        id: device.id,
        name: device.name,
        location: device.location,
        deviceKey: device.deviceKey,
        status: device.status,
        createdAt: device.createdAt,
      },
    });
  } catch (error) {
    console.error('Error creating device:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
