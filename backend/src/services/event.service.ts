import prisma from '../utils/prismaClient';

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export type UpdateEventInput = Partial<CreateEventInput>;

/**
 * Creates a new event. Rejects duplicate event codes.
 */
export async function createEvent(input: CreateEventInput) {
  const existing = await prisma.event.findUnique({ where: { eventCode: input.eventCode } });
  if (existing) {
    throw new Error('EVENT_CODE_TAKEN');
  }

  return prisma.event.create({
    data: {
      ...input,
      dateTime: new Date(input.dateTime),
    },
  });
}

/**
 * Returns all events whose date/time is in the future.
 */
export async function getUpcomingEvents() {
  return prisma.event.findMany({
    where: { dateTime: { gt: new Date() } },
    orderBy: { dateTime: 'asc' },
  });
}

/**
 * Searches events by optional filters: name, venue, category, date range, price range.
 */
export async function searchEvents(filters: {
  name?: string;
  venue?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  priceMin?: number;
  priceMax?: number;
}) {
  return prisma.event.findMany({
    where: {
      ...(filters.name && { name: { contains: filters.name } }),
      ...(filters.venue && { venue: { contains: filters.venue } }),
      ...(filters.category && { category: filters.category }),
      ...(filters.dateFrom || filters.dateTo
        ? {
            dateTime: {
              ...(filters.dateFrom && { gte: new Date(filters.dateFrom) }),
              ...(filters.dateTo && { lte: new Date(filters.dateTo) }),
            },
          }
        : {}),
      ...(filters.priceMin !== undefined || filters.priceMax !== undefined
        ? {
            ticketPrice: {
              ...(filters.priceMin !== undefined && { gte: filters.priceMin }),
              ...(filters.priceMax !== undefined && { lte: filters.priceMax }),
            },
          }
        : {}),
    },
    orderBy: { dateTime: 'asc' },
  });
}

/**
 * Updates an event by ID. Rejects if the new event code is already used by another event.
 */
export async function updateEvent(id: number, input: UpdateEventInput) {
  if (input.eventCode) {
    const existing = await prisma.event.findUnique({ where: { eventCode: input.eventCode } });
    if (existing && existing.id !== id) {
      throw new Error('EVENT_CODE_TAKEN');
    }
  }

  return prisma.event.update({
    where: { id },
    data: {
      ...input,
      ...(input.dateTime && { dateTime: new Date(input.dateTime) }),
    },
  });
}

/**
 * Deletes an event by ID.
 */
export async function deleteEvent(id: number) {
  return prisma.event.delete({ where: { id } });
}

/**
 * Adds seats to an event.
 */
export async function addSeats(id: number, seats: number) {
  return prisma.event.update({
    where: { id },
    data: { seatsAvailable: { increment: seats } },
  });
}

/**
 * Returns a single event by ID.
 */
export async function getEventById(id: number) {
  return prisma.event.findUnique({ where: { id } });
}
