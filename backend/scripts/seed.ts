import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@events.com' },
    update: {},
    create: {
      email: 'admin@events.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'admin',
    },
  });

  // Create regular user
  const userPassword = await bcrypt.hash('User@123', 10);
  await prisma.user.upsert({
    where: { email: 'user@events.com' },
    update: {},
    create: {
      email: 'user@events.com',
      password: userPassword,
      name: 'Regular User',
      role: 'user',
    },
  });

  // Create sample events
  const future1 = new Date();
  future1.setMonth(future1.getMonth() + 2);

  const future2 = new Date();
  future2.setMonth(future2.getMonth() + 3);

  const future3 = new Date();
  future3.setMonth(future3.getMonth() + 4);

  await prisma.event.upsert({
    where: { eventCode: 'CONCERT-001' },
    update: {},
    create: {
      eventCode: 'CONCERT-001',
      name: 'Summer Music Festival',
      venue: 'Central Park Arena',
      category: 'concert',
      dateTime: future1,
      ticketPrice: 75.0,
      seatsAvailable: 500,
    },
  });

  await prisma.event.upsert({
    where: { eventCode: 'CONF-001' },
    update: {},
    create: {
      eventCode: 'CONF-001',
      name: 'Tech Innovation Summit 2027',
      venue: 'Convention Center Hall A',
      category: 'conference',
      dateTime: future2,
      ticketPrice: 150.0,
      seatsAvailable: 200,
    },
  });

  await prisma.event.upsert({
    where: { eventCode: 'SPORTS-001' },
    update: {},
    create: {
      eventCode: 'SPORTS-001',
      name: 'Championship Finals',
      venue: 'National Stadium',
      category: 'sports',
      dateTime: future3,
      ticketPrice: 50.0,
      seatsAvailable: 1000,
    },
  });

  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
