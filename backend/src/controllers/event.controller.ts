import { Response } from 'express';
import { validationResult } from 'express-validator';
import { AuthRequest } from '../types';
import {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats,
  getEventById,
} from '../services/event.service';

export async function createEventHandler(req: AuthRequest, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const event = await createEvent(req.body);
    res.status(201).json({ message: 'Event created successfully.', event });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'EVENT_CODE_TAKEN') {
      res.status(409).json({ message: 'An event with this code already exists.' });
      return;
    }
    res.status(500).json({ message: 'Internal server error.' });
  }
}

export async function getEventsHandler(_req: AuthRequest, res: Response): Promise<void> {
  try {
    const events = await getUpcomingEvents();
    res.status(200).json({ events });
  } catch {
    res.status(500).json({ message: 'Internal server error.' });
  }
}

export async function searchEventsHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { name, venue, category, dateFrom, dateTo, priceMin, priceMax } = req.query as Record<string, string>;
    const events = await searchEvents({
      name,
      venue,
      category,
      dateFrom,
      dateTo,
      priceMin: priceMin !== undefined ? parseFloat(priceMin) : undefined,
      priceMax: priceMax !== undefined ? parseFloat(priceMax) : undefined,
    });
    res.status(200).json({ events });
  } catch {
    res.status(500).json({ message: 'Internal server error.' });
  }
}

export async function updateEventHandler(req: AuthRequest, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const id = parseInt(req.params.id as string);
    const event = await updateEvent(id, req.body);
    res.status(200).json({ message: 'Event updated successfully.', event });
  } catch (err: unknown) {
    if (err instanceof Error) {
      if (err.message === 'EVENT_CODE_TAKEN') {
        res.status(409).json({ message: 'An event with this code already exists.' });
        return;
      }
      if (err.message.includes('Record to update not found')) {
        res.status(404).json({ message: 'Event not found.' });
        return;
      }
    }
    res.status(500).json({ message: 'Internal server error.' });
  }
}

export async function deleteEventHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id as string);
    await deleteEvent(id);
    res.status(200).json({ message: 'Event deleted successfully.' });
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('Record to delete does not exist')) {
      res.status(404).json({ message: 'Event not found.' });
      return;
    }
    res.status(500).json({ message: 'Internal server error.' });
  }
}

export async function addSeatsHandler(req: AuthRequest, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const id = parseInt(req.params.id as string);
    const { seats } = req.body;

    const existing = await getEventById(id);
    if (!existing) {
      res.status(404).json({ message: 'Event not found.' });
      return;
    }

    const event = await addSeats(id, seats);
    res.status(200).json({ message: 'Seats added successfully.', event });
  } catch {
    res.status(500).json({ message: 'Internal server error.' });
  }
}
