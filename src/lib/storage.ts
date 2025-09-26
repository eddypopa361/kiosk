import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export function calculateChecksum(buffer: Buffer): string {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

export async function uploadAsset(
  file: Buffer,
  filename: string,
  contentType: string
): Promise<{ storageKey: string; publicUrl: string }> {
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const timestamp = Date.now();
  const ext = path.extname(filename);
  const baseName = path.basename(filename, ext);
  const uniqueFilename = `${timestamp}-${baseName}${ext}`;
  const storageKey = `uploads/${uniqueFilename}`;
  const filePath = path.join(uploadsDir, uniqueFilename);

  fs.writeFileSync(filePath, file);

  const publicUrl = `/uploads/${uniqueFilename}`;

  return {
    storageKey,
    publicUrl,
  };
}

export async function getSignedUrl(storageKey: string, expiresIn = 3600): Promise<string> {
  return `/${storageKey}`;
}
