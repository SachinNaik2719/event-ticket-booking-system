import prisma from '../utils/prismaClient';

/**
 * Books tickets for an event on behalf of a user.
 *
 * Business rules enforced:
 * - Event must exist.
 * - Event must not be in the past.
 * - Ticket count must be >= 1 and <= seatsAvailable.
 * - Seats are decremented atomically via a transaction.
 */
export async function bookTickets(userId: number, eventId: number, tickets: number) {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new Error('INVALID_TICKET_COUNT');
  }

  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new Error('EVENT_NOT_FOUND');
    }

    if (event.dateTime <= new Date()) {
      throw new Error('EVENT_PAST');
    }

    if (tickets > event.seatsAvailable) {
      throw new Error('INSUFFICIENT_SEATS');
    }

    // Decrement seats and create booking record atomically
    await tx.event.update({
      where: { id: eventId },
      data: { seatsAvailable: { decrement: tickets } },
    });

    const booking = await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPrice: event.ticketPrice * tickets,
        status: 'confirmed',
      },
    });

    return booking;
  });
}

/**
 * Returns all bookings for the given user, with event details.
 */
export async function getUserBookings(userId: number) {
  return prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { bookedAt: 'desc' },
  });
}

/**
 * Cancels a booking.
 *
 * Business rules enforced:
 * - Only the owner can cancel.
 * - Cancellation is only allowed before the event starts.
 * - A booking cannot be cancelled twice.
 * - Seats are restored atomically.
 */
export async function cancelBooking(bookingId: number, userId: number) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) {
      throw new Error('BOOKING_NOT_FOUND');
    }

    if (booking.userId !== userId) {
      throw new Error('UNAUTHORIZED');
    }

    if (booking.status === 'cancelled') {
      throw new Error('ALREADY_CANCELLED');
    }

    if (booking.event.dateTime <= new Date()) {
      throw new Error('EVENT_ALREADY_STARTED');
    }

    await tx.event.update({
      where: { id: booking.eventId },
      data: { seatsAvailable: { increment: booking.tickets } },
    });

    return tx.booking.update({
      where: { id: bookingId },
      data: { status: 'cancelled' },
    });
  });
}
