import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@events.com' },
    update: {},
    create: {
      email: 'admin@events.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'admin',
    },
  });
  console.log('Seeded admin:', admin.email);

  // Create a sample regular user
  const userPassword = await bcrypt.hash('User@123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'user@events.com' },
    update: {},
    create: {
      email: 'user@events.com',
      password: userPassword,
      name: 'Regular User',
      role: 'user',
    },
  });
  console.log('Seeded user:', user.email);

  // Create sample events
  const futureDate1 = new Date();
  futureDate1.setDate(futureDate1.getDate() + 30);

  const futureDate2 = new Date();
  futureDate2.setDate(futureDate2.getDate() + 60);

  await prisma.event.upsert({
    where: { eventCode: 'CONCERT-001' },
    update: {},
    create: {
      eventCode: 'CONCERT-001',
      name: 'Summer Music Festival',
      venue: 'Central Park Arena',
      category: 'concert',
      dateTime: futureDate1,
      ticketPrice: 75.0,
      seatsAvailable: 500,
    },
  });

  await prisma.event.upsert({
    where: { eventCode: 'CONF-001' },
    update: {},
    create: {
      eventCode: 'CONF-001',
      name: 'Tech Innovation Summit 2026',
      venue: 'Convention Center Hall A',
      category: 'conference',
      dateTime: futureDate2,
      ticketPrice: 150.0,
      seatsAvailable: 200,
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
