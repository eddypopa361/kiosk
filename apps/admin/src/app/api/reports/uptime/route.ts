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

    const deviceWhere: any = {};
    if (deviceId) {
      deviceWhere.id = deviceId;
    }

    const devices = await prisma.device.findMany({
      where: deviceWhere,
      include: {
        events: {
          where: {
            eventType: 'heartbeat',
            createdAt: {
              gte: fromDate,
              lte: toDate,
            },
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    const uptimeData = devices.map((device: any) => {
      const heartbeats = device.events;
      const totalHeartbeats = heartbeats.length;
      
      const periodMs = toDate.getTime() - fromDate.getTime();
      const expectedHeartbeats = Math.floor(periodMs / (30 * 1000));
      
      const uptimePercentage = expectedHeartbeats > 0 
        ? Math.min((totalHeartbeats / expectedHeartbeats) * 100, 100)
        : 0;

      return {
        deviceId: device.id,
        deviceName: device.name,
        deviceLocation: device.location,
        uptimePercentage,
        totalHeartbeats,
        expectedHeartbeats,
        lastSeen: device.lastSeenAt?.toISOString() || 'Never',
      };
    });

    if (format === 'csv') {
      const csvHeader = 'Device ID,Device Name,Location,Uptime %,Total Heartbeats,Expected Heartbeats,Last Seen\n';
      const csvRows = uptimeData.map((item: any) => 
        `${item.deviceId},${item.deviceName},${item.deviceLocation || ''},${item.uptimePercentage.toFixed(1)},${item.totalHeartbeats},${item.expectedHeartbeats},${item.lastSeen}`
      ).join('\n');
      
      return new Response(csvHeader + csvRows, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="uptime-report-${from}-to-${to}.csv"`,
        },
      });
    }

    return NextResponse.json({ data: uptimeData });
  } catch (error) {
    console.error('Error generating uptime report:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
