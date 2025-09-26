import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface BatchEvent {
  eventType: 'content_start' | 'content_end' | 'error';
  assetId?: string;
  message?: string;
  startedAt?: string;
  endedAt?: string;
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('[Batch Events] Missing or invalid authorization header');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const deviceToken = authHeader.substring(7);
    const body = await request.json();
    console.log('[Batch Events] Received request body:', JSON.stringify(body, null, 2));
    
    const { events } = body;

    if (!Array.isArray(events) || events.length === 0) {
      console.log('[Batch Events] Invalid events array:', events);
      return NextResponse.json({ error: 'Events array is required' }, { status: 400 });
    }

    if (events.length > 100) {
      console.log('[Batch Events] Too many events:', events.length);
      return NextResponse.json({ error: 'Too many events in batch (max 100)' }, { status: 400 });
    }

    const device = await prisma.device.findFirst({
      where: { deviceToken },
    });

    if (!device) {
      return NextResponse.json({ error: 'Device not found or invalid token' }, { status: 401 });
    }

    const validEvents = events.map((event: BatchEvent) => {
      const validTypes = ['content_start', 'content_end', 'error'];
      if (!validTypes.includes(event.eventType)) {
        throw new Error(`Invalid event type: ${event.eventType}`);
      }

      return {
        deviceId: device.id,
        eventType: event.eventType,
        assetId: event.assetId || null,
        message: event.message || null,
        startedAt: event.startedAt ? new Date(event.startedAt) : null,
        endedAt: event.endedAt ? new Date(event.endedAt) : null,
        createdAt: new Date(),
      };
    });

    await prisma.event.createMany({
      data: validEvents,
    });

    return NextResponse.json({ 
      success: true, 
      processed: validEvents.length,
      message: `Successfully processed ${validEvents.length} events`
    });
  } catch (error) {
    console.error('Error processing batch events:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    }, { status: 500 });
  }
}
