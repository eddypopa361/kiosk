import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';

declare global {
  var deviceConnections: Map<string, WritableStreamDefaultWriter> | undefined;
}

function sendCommandToDevice(deviceId: string, command: any) {
  console.log(`[Commands] Attempting to send command to device ${deviceId}:`, command);
  
  const connections = globalThis.deviceConnections;
  if (!connections) {
    console.log(`[Commands] No global deviceConnections found`);
    return false;
  }
  
  console.log(`[Commands] Active connections:`, Array.from(connections.keys()));
  
  const writer = connections.get(deviceId);
  if (writer) {
    try {
      const encoder = new TextEncoder();
      const data = `data: ${JSON.stringify(command)}\n\n`;
      writer.write(encoder.encode(data));
      console.log(`[Commands] Command sent successfully to device ${deviceId}`);
      return true;
    } catch (error) {
      console.error(`[Commands] Error sending command to device ${deviceId}:`, error);
      connections.delete(deviceId);
      return false;
    }
  } else {
    console.log(`[Commands] No active connection found for device ${deviceId}`);
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { deviceId, type, payloadJson } = await request.json();

    if (!deviceId || !type) {
      return NextResponse.json({ error: 'Device ID and command type are required' }, { status: 400 });
    }

    const validTypes = ['reload', 'set_playlist_now', 'show_message', 'reboot'];
    if (!validTypes.includes(type)) {
      return NextResponse.json({ error: 'Invalid command type' }, { status: 400 });
    }

    const device = await prisma.device.findUnique({
      where: { id: deviceId },
    });

    if (!device) {
      return NextResponse.json({ error: 'Device not found' }, { status: 404 });
    }

    const command = await prisma.command.create({
      data: {
        deviceId,
        type,
        payloadJson: payloadJson || '{}',
        status: 'pending',
        createdAt: new Date(),
      },
    });

    const delivered = sendCommandToDevice(deviceId, {
      commandId: command.id,
      type: command.type,
      payload: JSON.parse(command.payloadJson),
    });

    return NextResponse.json({
      commandId: command.id,
      status: 'pending',
      delivered,
      message: delivered ? 'Command sent to device' : 'Device not connected',
    });
  } catch (error) {
    console.error('Error creating command:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const deviceId = searchParams.get('deviceId');
    const status = searchParams.get('status');

    const where: any = {};
    if (deviceId) where.deviceId = deviceId;
    if (status) where.status = status;

    const commands = await prisma.command.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        device: {
          select: { name: true, location: true },
        },
      },
    });

    return NextResponse.json({ commands });
  } catch (error) {
    console.error('Error fetching commands:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
