const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function updateAssets() {
  console.log('Updating asset URLs...');
  
  await prisma.asset.updateMany({
    where: {
      storageKey: 'demo/welcome-image.jpg'
    },
    data: {
      publicUrl: 'https://picsum.photos/1920/1080?random=1'
    }
  });
  
  await prisma.asset.updateMany({
    where: {
      storageKey: 'demo/specials-image.jpg'
    },
    data: {
      publicUrl: 'https://picsum.photos/1920/1080?random=3'
    }
  });
  
  console.log('Assets updated successfully!');
  await prisma.$disconnect();
}

updateAssets().catch(console.error);
