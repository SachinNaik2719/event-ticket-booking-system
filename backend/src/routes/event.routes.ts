import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';
import {
  createEventHandler,
  getEventsHandler,
  searchEventsHandler,
  updateEventHandler,
  deleteEventHandler,
  addSeatsHandler,
} from '../controllers/event.controller';

const router = Router();

// All event routes require authentication
router.use(authenticate);

router.get('/', getEventsHandler);
router.get('/search', searchEventsHandler);

router.post(
  '/',
  requireAdmin,
  [
    body('eventCode').notEmpty().withMessage('Event code is required.'),
    body('name').notEmpty().withMessage('Event name is required.'),
    body('venue').notEmpty().withMessage('Venue is required.'),
    body('category')
      .isIn(['concert', 'conference', 'sports', 'theatre'])
      .withMessage('Category must be one of: concert, conference, sports, theatre.'),
    body('dateTime').isISO8601().withMessage('Valid date and time is required.'),
    body('ticketPrice').isFloat({ min: 0 }).withMessage('Ticket price must be a non-negative number.'),
    body('seatsAvailable').isInt({ min: 1 }).withMessage('Seats available must be at least 1.'),
  ],
  createEventHandler
);

router.put(
  '/:id',
  requireAdmin,
  [
    body('ticketPrice').optional().isFloat({ min: 0 }).withMessage('Ticket price must be a non-negative number.'),
    body('seatsAvailable').optional().isInt({ min: 0 }).withMessage('Seats available must be a non-negative integer.'),
    body('category')
      .optional()
      .isIn(['concert', 'conference', 'sports', 'theatre'])
      .withMessage('Category must be one of: concert, conference, sports, theatre.'),
    body('dateTime').optional().isISO8601().withMessage('Valid date and time is required.'),
  ],
  updateEventHandler
);

router.delete('/:id', requireAdmin, deleteEventHandler);

router.post(
  '/:id/add-seats',
  requireAdmin,
  [body('seats').isInt({ min: 1 }).withMessage('Seats must be a positive integer.')],
  addSeatsHandler
);

export default router;
