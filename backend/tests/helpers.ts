import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL ?? 'file:./prisma/test.db' } },
});

export async function cleanDatabase() {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

export async function createTestUser(role: 'user' | 'admin' = 'user') {
  const password = await bcrypt.hash('Test@123', 10);
  return prisma.user.create({
    data: {
      email: `${role}-${Date.now()}@test.com`,
      password,
      name: `Test ${role}`,
      role,
    },
  });
}

export function generateToken(userId: number, email: string, role: string): string {
  return jwt.sign(
    { userId, email, role },
    process.env.JWT_SECRET || 'test-jwt-secret-key',
    { expiresIn: '1h' }
  );
}

export async function createTestEvent(overrides: Partial<{
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}> = {}) {
  const future = new Date();
  future.setDate(future.getDate() + 7);

  return prisma.event.create({
    data: {
      eventCode: overrides.eventCode ?? `EVT-${Date.now()}`,
      name: overrides.name ?? 'Test Event',
      venue: overrides.venue ?? 'Test Venue',
      category: overrides.category ?? 'concert',
      dateTime: overrides.dateTime ?? future,
      ticketPrice: overrides.ticketPrice ?? 50.0,
      seatsAvailable: overrides.seatsAvailable ?? 100,
    },
  });
}

export { prisma };
