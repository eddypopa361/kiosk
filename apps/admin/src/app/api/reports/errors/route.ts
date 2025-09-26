import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');
    const deviceId = searchParams.get('deviceId');
    const format = searchParams.get('format');

    if (!from || !to) {
      return NextResponse.json({ error: 'Date range is required' }, { status: 400 });
    }

    const fromDate = new Date(from);
    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999);

    const where: any = {
      eventType: 'error',
      createdAt: {
        gte: fromDate,
        lte: toDate,
      },
    };

    if (deviceId) {
      where.deviceId = deviceId;
    }

    const errorEvents = await prisma.event.findMany({
      where,
      include: {
        device: {
          select: {
            name: true,
            location: true,
          },
        },
        asset: {
          select: {
            storageKey: true,
            type: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const errorData = errorEvents.map((event: any) => ({
      id: event.id,
      deviceName: event.device.name,
      deviceLocation: event.device.location,
      message: event.message || 'Unknown error',
      assetName: event.asset?.storageKey.split('/').pop() || null,
      assetType: event.asset?.type || null,
      createdAt: event.createdAt.toISOString(),
    }));

    if (format === 'csv') {
      const csvHeader = 'Event ID,Device Name,Device Location,Error Message,Asset Name,Asset Type,Timestamp\n';
      const csvRows = errorData.map((item: any) => 
        `${item.id},${item.deviceName},${item.deviceLocation || ''},${item.message},${item.assetName || ''},${item.assetType || ''},${item.createdAt}`
      ).join('\n');
      
      return new Response(csvHeader + csvRows, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="errors-report-${from}-to-${to}.csv"`,
        },
      });
    }

    return NextResponse.json({ data: errorData });
  } catch (error) {
    console.error('Error generating errors report:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
