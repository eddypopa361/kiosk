import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { RRule } from 'rrule';

export async function GET(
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

    const device = await prisma.device.findFirst({
      where: {
        id: deviceId,
        deviceToken: deviceToken,
      },
      include: {
        group: true,
      },
    });
    
    if (!device) {
      return NextResponse.json({ error: 'Device not found or invalid token' }, { status: 401 });
    }

    const now = new Date();
    const validForSec = 600; // 10 minutes
    const windowEnd = new Date(now.getTime() + 48 * 60 * 60 * 1000); // 48 hours

    const schedules = await prisma.schedule.findMany({
      where: {
        OR: [
          { targetType: 'device', targetId: device.id },
          { targetType: 'group', targetId: device.groupId || '' },
        ],
      },
      include: {
        playlist: {
          include: {
            items: {
              include: {
                asset: true,
              },
              orderBy: {
                orderIndex: 'asc',
              },
            },
          },
        },
      },
    });

    const timeline: Array<{
      from: string;
      to: string;
      playlistId: string;
    }> = [];

    for (const schedule of schedules) {
      try {
        const scheduleStart = schedule.startAt ? new Date(schedule.startAt) : new Date(0);
        const scheduleEnd = schedule.endAt ? new Date(schedule.endAt) : new Date('2099-12-31');
        
        if (now < scheduleStart || now > scheduleEnd) {
          continue; // Skip inactive schedules
        }

        const rule = RRule.fromString(schedule.rrule);
        const occurrences = rule.between(now, windowEnd, true);

        for (const occurrence of occurrences) {
          const startTime = new Date(occurrence);
          
          let endTime = new Date(startTime);
          endTime.setHours(21, 0, 0, 0); // Default to 9 PM

          timeline.push({
            from: startTime.toISOString(),
            to: endTime.toISOString(),
            playlistId: schedule.playlistId,
          });
        }
      } catch (error) {
        console.error('Error parsing RRULE:', schedule.rrule, error);
      }
    }

    timeline.sort((a, b) => new Date(a.from).getTime() - new Date(b.from).getTime());

    const playlistIds = [...new Set(timeline.map(t => t.playlistId))];
    const playlists = await prisma.playlist.findMany({
      where: {
        id: { in: playlistIds },
      },
      include: {
        items: {
          include: {
            asset: true,
          },
          orderBy: {
            orderIndex: 'asc',
          },
        },
      },
    });

    let fallbackPlaylist = playlists.find(p => p.name.toLowerCase().includes('fallback')) || playlists[0];
    if (!fallbackPlaylist) {
      fallbackPlaylist = {
        id: 'fallback',
        name: 'Fallback',
        items: [],
        createdAt: now,
      };
    }

    const generateSignedUrl = (asset: any) => {
      if (asset.publicUrl && asset.publicUrl.trim() && (asset.publicUrl.startsWith('http://') || asset.publicUrl.startsWith('https://'))) {
        return asset.publicUrl;
      }
      return `${request.nextUrl.origin}/uploads/${asset.storageKey}`;
    };

    const manifestPlaylists = playlists.map(playlist => ({
      playlistId: playlist.id,
      items: playlist.items.map(item => ({
        assetId: item.asset.id,
        type: item.asset.type,
        url: generateSignedUrl(item.asset),
        durationSec: item.durationOverrideSec || item.asset.durationSec || 10,
        checksum: item.asset.checksum,
      })),
    }));

    if (!manifestPlaylists.find(p => p.playlistId === fallbackPlaylist.id)) {
      manifestPlaylists.push({
        playlistId: fallbackPlaylist.id,
        items: fallbackPlaylist.items.map((item: any) => ({
          assetId: item.asset.id,
          type: item.asset.type,
          url: generateSignedUrl(item.asset),
          durationSec: item.durationOverrideSec || item.asset.durationSec || 10,
          checksum: item.asset.checksum,
        })),
      });
    }

    const manifest = {
      deviceId: device.id,
      generatedAt: now.toISOString(),
      validForSec,
      playlists: manifestPlaylists,
      timeline,
      fallback: {
        playlistId: fallbackPlaylist.id,
        items: fallbackPlaylist.items.map((item: any) => ({
          assetId: item.asset.id,
          type: item.asset.type,
          url: generateSignedUrl(item.asset),
          durationSec: item.durationOverrideSec || item.asset.durationSec || 15,
          checksum: item.asset.checksum,
        })),
      },
      constraints: {
        maxBitrateKbps: 8000,
        maxWidth: 1920,
        retryBackoffSec: [5, 10, 20, 60],
      },
    };

    await prisma.device.update({
      where: { id: device.id },
      data: { lastSeenAt: now },
    });

    return NextResponse.json(manifest);
  } catch (error) {
    console.error('Error generating manifest:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
