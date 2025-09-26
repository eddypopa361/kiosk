import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { uploadAsset, calculateChecksum } from '@/lib/storage';
import { AssetUploadSchema } from '@kiosk/shared';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string;
    const durationSec = parseInt(formData.get('durationSec') as string);

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    const validatedData = AssetUploadSchema.parse({
      type,
      durationSec,
    });

    const buffer = Buffer.from(await file.arrayBuffer());
    const checksum = calculateChecksum(buffer);

    const existingAsset = await prisma.asset.findFirst({
      where: { checksum },
    });

    if (existingAsset) {
      return NextResponse.json(
        { error: 'Asset with this checksum already exists' },
        { status: 409 }
      );
    }

    const { storageKey, publicUrl } = await uploadAsset(
      buffer,
      file.name,
      file.type
    );

    const asset = await prisma.asset.create({
      data: {
        type: validatedData.type,
        storageKey,
        publicUrl,
        durationSec: validatedData.durationSec,
        checksum,
        sizeBytes: buffer.length,
        createdBy: payload.userId,
      },
    });

    return NextResponse.json({ asset });
  } catch (error) {
    console.error('Asset upload error:', error);
    return NextResponse.json(
      { error: 'Upload failed' },
      { status: 500 }
    );
  }
}
