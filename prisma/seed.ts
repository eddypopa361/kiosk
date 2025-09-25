import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@restaurant.com',
      passwordHash: await bcrypt.hash('admin123', 10),
      role: 'admin',
    },
  });

  console.log('✅ Created admin user:', adminUser.email);

  const deviceGroup = await prisma.deviceGroup.create({
    data: {
      name: 'Main Restaurant',
    },
  });

  console.log('✅ Created device group:', deviceGroup.name);

  const device1 = await prisma.device.create({
    data: {
      name: 'Entrance Display',
      location: 'Main Entrance',
      groupId: deviceGroup.id,
      deviceKey: 'demo_device_key_1',
      deviceToken: 'demo_device_token_1',
      timezone: 'America/New_York',
      status: 'offline',
    },
  });

  const device2 = await prisma.device.create({
    data: {
      name: 'Kitchen Display',
      location: 'Kitchen Area',
      groupId: deviceGroup.id,
      deviceKey: 'demo_device_key_2',
      deviceToken: 'demo_device_token_2',
      timezone: 'America/New_York',
      status: 'offline',
    },
  });

  console.log('✅ Created demo devices:', device1.name, device2.name);

  const asset1 = await prisma.asset.create({
    data: {
      type: 'image',
      storageKey: 'demo/welcome-image.jpg',
      publicUrl: 'https://via.placeholder.com/1920x1080/4f46e5/ffffff?text=Welcome+to+Our+Restaurant',
      durationSec: 10,
      checksum: 'demo_checksum_1',
      sizeBytes: 1024000,
      createdBy: adminUser.id,
    },
  });

  const asset2 = await prisma.asset.create({
    data: {
      type: 'video',
      storageKey: 'demo/menu-video.mp4',
      publicUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      durationSec: 30,
      checksum: 'demo_checksum_2',
      sizeBytes: 5120000,
      createdBy: adminUser.id,
    },
  });

  const asset3 = await prisma.asset.create({
    data: {
      type: 'image',
      storageKey: 'demo/specials-image.jpg',
      publicUrl: 'https://via.placeholder.com/1920x1080/059669/ffffff?text=Today%27s+Specials',
      durationSec: 15,
      checksum: 'demo_checksum_3',
      sizeBytes: 2048000,
      createdBy: adminUser.id,
    },
  });

  console.log('✅ Created demo assets:', asset1.type, asset2.type, asset3.type);

  const playlist = await prisma.playlist.create({
    data: {
      name: 'Main Menu Display',
    },
  });

  await prisma.playlistItem.createMany({
    data: [
      {
        playlistId: playlist.id,
        assetId: asset1.id,
        orderIndex: 0,
      },
      {
        playlistId: playlist.id,
        assetId: asset2.id,
        orderIndex: 1,
      },
      {
        playlistId: playlist.id,
        assetId: asset3.id,
        orderIndex: 2,
      },
    ],
  });

  console.log('✅ Created demo playlist with 3 items');

  const fallbackPlaylist = await prisma.playlist.create({
    data: {
      name: 'Fallback Content',
    },
  });

  await prisma.playlistItem.create({
    data: {
      playlistId: fallbackPlaylist.id,
      assetId: asset1.id,
      orderIndex: 0,
      durationOverrideSec: 15,
    },
  });

  console.log('✅ Created fallback playlist');

  const schedule = await prisma.schedule.create({
    data: {
      name: 'Daily Menu Display',
      playlistId: playlist.id,
      rrule: 'FREQ=DAILY;BYHOUR=9;BYMINUTE=0',
      startAt: new Date('2025-01-01T09:00:00Z'),
      endAt: new Date('2025-12-31T21:00:00Z'),
      timezone: 'America/New_York',
      targetType: 'group',
      targetId: deviceGroup.id,
    },
  });

  console.log('✅ Created demo schedule:', schedule.name);

  console.log('🎉 Seeding completed successfully!');
  console.log('');
  console.log('Demo credentials:');
  console.log('Email: admin@restaurant.com');
  console.log('Password: admin123');
  console.log('');
  console.log('Demo device keys:');
  console.log('Device 1: demo_device_key_1');
  console.log('Device 2: demo_device_key_2');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
