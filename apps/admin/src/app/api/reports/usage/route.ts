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
      eventType: 'content_start',
      createdAt: {
        gte: fromDate,
        lte: toDate,
      },
    };

    if (deviceId) {
      where.deviceId = deviceId;
    }

    const events = await prisma.event.findMany({
      where,
      include: {
        asset: {
          select: {
            id: true,
            storageKey: true,
            type: true,
            durationSec: true,
          },
        },
      },
    });

    const usageMap = new Map<string, {
      assetId: string;
      assetName: string;
      playCount: number;
      totalPlaytimeSec: number;
    }>();

    events.forEach((event: any) => {
      if (!event.asset) return;

      const assetId = event.asset.id;
      const assetName = event.asset.storageKey.split('/').pop() || event.asset.id;
      const duration = event.asset.durationSec;

      if (usageMap.has(assetId)) {
        const existing = usageMap.get(assetId)!;
        existing.playCount += 1;
        existing.totalPlaytimeSec += duration;
      } else {
        usageMap.set(assetId, {
          assetId,
          assetName,
          playCount: 1,
          totalPlaytimeSec: duration,
        });
      }
    });

    const usageData = Array.from(usageMap.values()).sort((a, b) => b.playCount - a.playCount);

    if (format === 'csv') {
      const csvHeader = 'Asset ID,Asset Name,Play Count,Total Playtime (seconds)\n';
      const csvRows = usageData.map(item => 
        `${item.assetId},${item.assetName},${item.playCount},${item.totalPlaytimeSec}`
      ).join('\n');
      
      return new Response(csvHeader + csvRows, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="usage-report-${from}-to-${to}.csv"`,
        },
      });
    }

    return NextResponse.json({ data: usageData });
  } catch (error) {
    console.error('Error generating usage report:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
