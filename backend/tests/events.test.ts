import request from 'supertest';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '..', '.env.test') });

import app from '../src/app';
import { cleanDatabase, createTestUser, generateToken, createTestEvent } from './helpers';

let adminToken: string;
let userToken: string;

beforeEach(async () => {
  await cleanDatabase();
  const admin = await createTestUser('admin');
  const user = await createTestUser('user');
  adminToken = generateToken(admin.id, admin.email, admin.role);
  userToken = generateToken(user.id, user.email, user.role);
});

const futureDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 10);
  return d.toISOString();
};

const validEvent = () => ({
  eventCode: `EVT-${Date.now()}`,
  name: 'Rock Concert',
  venue: 'Madison Square Garden',
  category: 'concert',
  dateTime: futureDate(),
  ticketPrice: 100,
  seatsAvailable: 200,
});

describe('POST /api/events', () => {
  it('admin can create an event and returns 201', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEvent());
    expect(res.status).toBe(201);
    expect(res.body.event).toHaveProperty('id');
    expect(res.body.event.name).toBe('Rock Concert');
  });

  it('returns 403 when a regular user tries to create an event', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(validEvent());
    expect(res.status).toBe(403);
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).post('/api/events').send(validEvent());
    expect(res.status).toBe(401);
  });

  it('returns 409 for a duplicate event code', async () => {
    const payload = validEvent();
    await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send(payload);
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/already exists/i);
  });

  it('returns 400 for an invalid category', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...validEvent(), category: 'invalid-category' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/events', () => {
  it('returns only upcoming events', async () => {
    // Create a future event
    await createTestEvent();
    // Create a past event
    const past = new Date();
    past.setDate(past.getDate() - 1);
    await createTestEvent({ dateTime: past });

    const res = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.events.length).toBe(1);
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/events/search', () => {
  beforeEach(async () => {
    await createTestEvent({ name: 'Jazz Night', category: 'concert', ticketPrice: 50, venue: 'Blue Note' });
    await createTestEvent({ name: 'Tech Summit', category: 'conference', ticketPrice: 200 });
  });

  it('filters by category', async () => {
    const res = await request(app)
      .get('/api/events/search?category=conference')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.events.every((e: { category: string }) => e.category === 'conference')).toBe(true);
  });

  it('filters by name (partial match)', async () => {
    const res = await request(app)
      .get('/api/events/search?name=Jazz')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.events[0].name).toMatch(/Jazz/i);
  });

  it('filters by price range', async () => {
    const res = await request(app)
      .get('/api/events/search?priceMin=100&priceMax=300')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.events.every((e: { ticketPrice: number }) => e.ticketPrice >= 100 && e.ticketPrice <= 300)).toBe(true);
  });

  it('filters by venue (partial match)', async () => {
    const res = await request(app)
      .get('/api/events/search?venue=Blue')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.events.length).toBe(1);
    expect(res.body.events[0].venue).toMatch(/Blue/i);
  });

  it('filters by date range', async () => {
    const future = new Date();
    future.setDate(future.getDate() + 5);
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() + 1);
    const dateTo = new Date();
    dateTo.setDate(dateTo.getDate() + 10);

    const res = await request(app)
      .get(`/api/events/search?dateFrom=${dateFrom.toISOString()}&dateTo=${dateTo.toISOString()}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    // All returned events must be within the date range
    res.body.events.forEach((e: { dateTime: string }) => {
      const dt = new Date(e.dateTime);
      expect(dt >= dateFrom).toBe(true);
      expect(dt <= dateTo).toBe(true);
    });
  });
});

describe('PUT /api/events/:id', () => {
  it('admin can update an event', async () => {
    const event = await createTestEvent();
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated Name' });
    expect(res.status).toBe(200);
    expect(res.body.event.name).toBe('Updated Name');
  });

  it('returns 409 when updating to a duplicate event code', async () => {
    const event1 = await createTestEvent({ eventCode: 'CODE-1' });
    const event2 = await createTestEvent({ eventCode: 'CODE-2' });
    const res = await request(app)
      .put(`/api/events/${event2.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ eventCode: event1.eventCode });
    expect(res.status).toBe(409);
  });

  it('returns 403 for regular users', async () => {
    const event = await createTestEvent();
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Hacked' });
    expect(res.status).toBe(403);
  });
});

describe('DELETE /api/events/:id', () => {
  it('admin can delete an event', async () => {
    const event = await createTestEvent();
    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });

  it('returns 403 for regular users', async () => {
    const event = await createTestEvent();
    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  it('admin can add seats to an event', async () => {
    const event = await createTestEvent({ seatsAvailable: 100 });
    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });
    expect(res.status).toBe(200);
    expect(res.body.event.seatsAvailable).toBe(150);
  });

  it('returns 403 for regular users', async () => {
    const event = await createTestEvent();
    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 50 });
    expect(res.status).toBe(403);
  });
});
