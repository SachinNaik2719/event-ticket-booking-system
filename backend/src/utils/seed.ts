import bcrypt from 'bcryptjs';
import prisma from './prismaClient';

/**
 * Seeds demo data only if the database is empty.
 * Safe to call on every server startup.
 */
export async function seedIfEmpty() {
  try {
    const userCount = await prisma.user.count();
    if (userCount > 0) {
      console.log('Database already has data, skipping seed.');
      return;
    }

    console.log('Empty database detected, seeding demo data...');

    // Admin user
    const adminPassword = await bcrypt.hash('Admin@123', 10);
    await prisma.user.create({
      data: {
        email: 'admin@events.com',
        password: adminPassword,
        name: 'Admin User',
        role: 'admin',
      },
    });

    // Regular user
    const userPassword = await bcrypt.hash('User@123', 10);
    await prisma.user.create({
      data: {
        email: 'user@events.com',
        password: userPassword,
        name: 'Regular User',
        role: 'user',
      },
    });

    // Sample events
    const future1 = new Date();
    future1.setMonth(future1.getMonth() + 2);

    const future2 = new Date();
    future2.setMonth(future2.getMonth() + 3);

    const future3 = new Date();
    future3.setMonth(future3.getMonth() + 4);

    await prisma.event.createMany({
      data: [
        {
          eventCode: 'CONCERT-001',
          name: 'Summer Music Festival',
          venue: 'Central Park Arena',
          category: 'concert',
          dateTime: future1,
          ticketPrice: 75.0,
          seatsAvailable: 500,
        },
        {
          eventCode: 'CONF-001',
          name: 'Tech Innovation Summit 2027',
          venue: 'Convention Center Hall A',
          category: 'conference',
          dateTime: future2,
          ticketPrice: 150.0,
          seatsAvailable: 200,
        },
        {
          eventCode: 'SPORTS-001',
          name: 'Championship Finals',
          venue: 'National Stadium',
          category: 'sports',
          dateTime: future3,
          ticketPrice: 50.0,
          seatsAvailable: 1000,
        },
      ],
    });

    console.log('Demo data seeded successfully.');
  } catch (err) {
    console.error('Seeding failed:', err);
  }
}
