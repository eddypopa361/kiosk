import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const deviceGroups = await prisma.deviceGroup.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ deviceGroups });
  } catch (error) {
    console.error('Error fetching device groups:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
