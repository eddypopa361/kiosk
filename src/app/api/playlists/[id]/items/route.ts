import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { assetId, durationOverrideSec } = await request.json();

    if (!assetId) {
      return NextResponse.json({ error: 'Asset ID is required' }, { status: 400 });
    }

    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
    });

    if (!asset) {
      return NextResponse.json({ error: 'Asset not found' }, { status: 404 });
    }

    const maxOrderIndex = await prisma.playlistItem.findFirst({
      where: { playlistId: params.id },
      orderBy: { orderIndex: 'desc' },
      select: { orderIndex: true },
    });

    const orderIndex = (maxOrderIndex?.orderIndex || 0) + 1;

    const playlistItem = await prisma.playlistItem.create({
      data: {
        playlistId: params.id,
        assetId,
        orderIndex,
        durationOverrideSec: durationOverrideSec || null,
      },
      include: {
        asset: true,
      },
    });

    return NextResponse.json({ playlistItem });
  } catch (error) {
    console.error('Error adding playlist item:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { items } = await request.json();

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: 'Items must be an array' }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        await tx.playlistItem.update({
          where: { id: item.id },
          data: {
            orderIndex: i + 1,
            durationOverrideSec: item.durationOverrideSec || null,
          },
        });
      }
    });

    const updatedPlaylist = await prisma.playlist.findUnique({
      where: { id: params.id },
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

    return NextResponse.json({ playlist: updatedPlaylist });
  } catch (error) {
    console.error('Error updating playlist items:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
