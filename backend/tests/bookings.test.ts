import request from 'supertest';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '..', '.env.test') });

import app from '../src/app';
import { cleanDatabase, createTestUser, generateToken, createTestEvent, prisma } from './helpers';

let userToken: string;
let userId: number;
let adminToken: string;

beforeEach(async () => {
  await cleanDatabase();
  const user = await createTestUser('user');
  const admin = await createTestUser('admin');
  userId = user.id;
  userToken = generateToken(user.id, user.email, user.role);
  adminToken = generateToken(admin.id, admin.email, admin.role);
});

describe('POST /api/events/:id/book', () => {
  it('books tickets and decrements seats available', async () => {
    const event = await createTestEvent({ seatsAvailable: 100, ticketPrice: 50 });
    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body.booking.tickets).toBe(2);
    expect(res.body.booking.totalPrice).toBe(100);
    expect(res.body.booking.status).toBe('confirmed');

    const updated = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updated!.seatsAvailable).toBe(98);
  });

  it('returns 400 when ticket count exceeds available seats', async () => {
    const event = await createTestEvent({ seatsAvailable: 1 });
    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/not enough seats/i);

    // Seats must not change
    const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchanged!.seatsAvailable).toBe(1);
  });

  it('returns 400 when tickets is 0', async () => {
    const event = await createTestEvent();
    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 0 });
    expect(res.status).toBe(400);
  });

  it('returns 400 when booking a past event', async () => {
    const past = new Date();
    past.setDate(past.getDate() - 1);
    const event = await createTestEvent({ dateTime: past });

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/past event/i);
  });

  it('returns 404 for a non-existent event', async () => {
    const res = await request(app)
      .post('/api/events/99999/book')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });
    expect(res.status).toBe(404);
  });

  it('returns 401 without a token', async () => {
    const event = await createTestEvent();
    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 1 });
    expect(res.status).toBe(401);
  });

  it('stores totalPrice as ticketPrice × tickets at booking time', async () => {
    const event = await createTestEvent({ ticketPrice: 75, seatsAvailable: 10 });
    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });
    expect(res.status).toBe(201);
    expect(res.body.booking.totalPrice).toBe(225);
  });
});

describe('GET /api/bookings/me', () => {
  it('returns only the logged-in user bookings', async () => {
    const event = await createTestEvent({ seatsAvailable: 50 });
    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });

    // Another user
    const other = await createTestUser('user');
    const otherToken = generateToken(other.id, other.email, other.role);
    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ tickets: 1 });

    const res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.bookings.length).toBe(1);
    expect(res.body.bookings[0].userId).toBe(userId);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  it('cancels a booking and restores seats', async () => {
    const event = await createTestEvent({ seatsAvailable: 10 });
    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });
    const bookingId = bookRes.body.booking.id;

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.booking.status).toBe('cancelled');

    const updated = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updated!.seatsAvailable).toBe(10);
  });

  it('returns 400 when cancelling an already-cancelled booking', async () => {
    const event = await createTestEvent({ seatsAvailable: 10 });
    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });
    const bookingId = bookRes.body.booking.id;

    await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already been cancelled/i);
  });

  it('returns 403 when another user tries to cancel the booking', async () => {
    const event = await createTestEvent({ seatsAvailable: 10 });
    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });
    const bookingId = bookRes.body.booking.id;

    const other = await createTestUser('user');
    const otherToken = generateToken(other.id, other.email, other.role);

    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(res.status).toBe(403);
  });

  it('returns 400 when cancelling after the event has started', async () => {
    const past = new Date();
    past.setDate(past.getDate() - 1);
    const event = await createTestEvent({ seatsAvailable: 10 });

    // Directly insert a booking for a past event to simulate this case
    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId: event.id,
        tickets: 1,
        totalPrice: event.ticketPrice,
        status: 'confirmed',
      },
    });

    // Backdate the event
    await prisma.event.update({ where: { id: event.id }, data: { dateTime: past } });

    const res = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/event has started/i);
  });

  it('returns 404 for a non-existent booking', async () => {
    const res = await request(app)
      .post('/api/bookings/99999/cancel')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(404);
  });
});
