import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanupDatabase() {
  console.log('Starting database cleanup...');

  try {
    // Delete in order respecting foreign key constraints
    console.log('Deleting order items...');
    await prisma.orderItem.deleteMany({});

    console.log('Deleting orders...');
    await prisma.order.deleteMany({});

    console.log('Deleting cart items...');
    await prisma.cartItem.deleteMany({});

    console.log('Deleting carts...');
    await prisma.cart.deleteMany({});

    console.log('Deleting items...');
    await prisma.item.deleteMany({});

    console.log('Deleting menus...');
    await prisma.menu.deleteMany({});

    console.log('Deleting restaurants...');
    await prisma.restaurant.deleteMany({});

    console.log('Deleting riders...');
    await prisma.rider.deleteMany({});

    console.log('Deleting sellers...');
    await prisma.seller.deleteMany({});

    console.log('Deleting addresses...');
    await prisma.address.deleteMany({});

    console.log('Deleting refresh sessions...');
    await prisma.refreshSession.deleteMany({});

    console.log('Deleting audit logs...');
    await prisma.auditLog.deleteMany({});

    // Delete all users except ADMIN
    console.log('Deleting non-admin users...');
    const deleteResult = await prisma.user.deleteMany({
      where: {
        role: {
          not: 'ADMIN',
        },
      },
    });

    console.log(`Deleted ${deleteResult.count} non-admin users`);

    // Verify admin user still exists
    const adminUsers = await prisma.user.findMany({
      where: { role: 'ADMIN' },
    });

    console.log(`Remaining admin users: ${adminUsers.length}`);
    adminUsers.forEach((admin) => {
      console.log(`- ${admin.email} (${admin.name})`);
    });

    console.log('Database cleanup completed successfully!');
  } catch (error) {
    console.error('Error during cleanup:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

cleanupDatabase()
  .then(() => {
    console.log('Script finished');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  });
