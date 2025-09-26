import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const deviceToken = authHeader.substring(7);

    const command = await prisma.command.findUnique({
      where: { id },
      include: { device: true },
    });

    if (!command) {
      return NextResponse.json({ error: 'Command not found' }, { status: 404 });
    }

    if (command.device.deviceToken !== deviceToken) {
      return NextResponse.json({ error: 'Unauthorized for this command' }, { status: 401 });
    }

    if (command.status !== 'pending') {
      return NextResponse.json({ error: 'Command already acknowledged' }, { status: 400 });
    }

    const updatedCommand = await prisma.command.update({
      where: { id },
      data: {
        status: 'acked',
        ackedAt: new Date(),
      },
    });

    return NextResponse.json({
      commandId: updatedCommand.id,
      status: updatedCommand.status,
      ackedAt: updatedCommand.ackedAt,
    });
  } catch (error) {
    console.error('Error acknowledging command:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
