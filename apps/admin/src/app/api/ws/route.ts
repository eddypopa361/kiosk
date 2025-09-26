import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const deviceConnections = new Map<string, WritableStreamDefaultWriter>();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ deviceId: string }> }
) {
  try {
    const { deviceId } = await params;
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response('Unauthorized', { status: 401 });
    }

    const deviceToken = authHeader.substring(7);

    const device = await prisma.device.findFirst({
      where: {
        id: deviceId,
        deviceToken: deviceToken,
      },
    });

    if (!device) {
      return new Response('Device not found or invalid token', { status: 401 });
    }

    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();

    deviceConnections.set(deviceId, writer);

    writer.write(encoder.encode('data: {"type":"connected"}\n\n'));

    request.signal.addEventListener('abort', () => {
      deviceConnections.delete(deviceId);
      writer.close();
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('SSE connection error:', error);
    return new Response('Internal server error', { status: 500 });
  }
}

export function sendCommandToDevice(deviceId: string, command: any) {
  const writer = deviceConnections.get(deviceId);
  if (writer) {
    const encoder = new TextEncoder();
    const data = `data: ${JSON.stringify(command)}\n\n`;
    writer.write(encoder.encode(data));
    return true;
  }
  return false;
}
