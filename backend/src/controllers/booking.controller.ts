import { Response } from 'express';
import { validationResult } from 'express-validator';
import { AuthRequest } from '../types';
import { bookTickets, getUserBookings, cancelBooking } from '../services/booking.service';

export async function bookTicketsHandler(req: AuthRequest, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const eventId = parseInt(req.params.id as string);
    const userId = req.user!.userId;
    const { tickets } = req.body;

    const booking = await bookTickets(userId, eventId, tickets);
    res.status(201).json({ message: 'Booking confirmed.', booking });
  } catch (err: unknown) {
    if (err instanceof Error) {
      const clientErrors: Record<string, [number, string]> = {
        EVENT_NOT_FOUND: [404, 'Event not found.'],
        EVENT_PAST: [400, 'Cannot book tickets for a past event.'],
        INSUFFICIENT_SEATS: [400, 'Not enough seats available.'],
        INVALID_TICKET_COUNT: [400, 'Ticket count must be a whole number of at least 1.'],
      };
      const mapped = clientErrors[err.message];
      if (mapped) {
        res.status(mapped[0]).json({ message: mapped[1] });
        return;
      }
    }
    res.status(500).json({ message: 'Internal server error.' });
  }
}

export async function getMyBookingsHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const bookings = await getUserBookings(userId);
    res.status(200).json({ bookings });
  } catch {
    res.status(500).json({ message: 'Internal server error.' });
  }
}

export async function cancelBookingHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const bookingId = parseInt(req.params.id as string);
    const userId = req.user!.userId;

    const booking = await cancelBooking(bookingId, userId);
    res.status(200).json({ message: 'Booking cancelled successfully.', booking });
  } catch (err: unknown) {
    if (err instanceof Error) {
      const clientErrors: Record<string, [number, string]> = {
        BOOKING_NOT_FOUND: [404, 'Booking not found.'],
        UNAUTHORIZED: [403, 'You can only cancel your own bookings.'],
        ALREADY_CANCELLED: [400, 'This booking has already been cancelled.'],
        EVENT_ALREADY_STARTED: [400, 'Cannot cancel a booking after the event has started.'],
      };
      const mapped = clientErrors[err.message];
      if (mapped) {
        res.status(mapped[0]).json({ message: mapped[1] });
        return;
      }
    }
    res.status(500).json({ message: 'Internal server error.' });
  }
}
