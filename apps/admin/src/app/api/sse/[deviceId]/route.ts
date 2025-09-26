import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

declare global {
  var deviceConnections: Map<string, WritableStreamDefaultWriter> | undefined;
}

const deviceConnections = globalThis.deviceConnections ?? new Map<string, WritableStreamDefaultWriter>();
globalThis.deviceConnections = deviceConnections;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ deviceId: string }> }
) {
  try {
    const { deviceId } = await params;
    const { searchParams } = new URL(request.url);
    const deviceToken = searchParams.get('token');
    
    if (!deviceToken) {
      return new Response('Unauthorized - no token', { status: 401 });
    }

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
    console.log(`[SSE] Device ${deviceId} connected. Active connections:`, Array.from(deviceConnections.keys()));

    writer.write(encoder.encode('data: {"type":"connected"}\n\n'));

    request.signal.addEventListener('abort', () => {
      console.log(`[SSE] Device ${deviceId} disconnected`);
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
  console.log(`[SSE] Attempting to send command to device ${deviceId}:`, command);
  console.log(`[SSE] Active connections:`, Array.from(deviceConnections.keys()));
  
  const writer = deviceConnections.get(deviceId);
  if (writer) {
    try {
      const encoder = new TextEncoder();
      const data = `data: ${JSON.stringify(command)}\n\n`;
      writer.write(encoder.encode(data));
      console.log(`[SSE] Command sent successfully to device ${deviceId}`);
      return true;
    } catch (error) {
      console.error(`[SSE] Error sending command to device ${deviceId}:`, error);
      deviceConnections.delete(deviceId);
      return false;
    }
  } else {
    console.log(`[SSE] No active connection found for device ${deviceId}`);
    return false;
  }
}
