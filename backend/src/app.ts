import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { body } from 'express-validator';

import authRoutes from './routes/auth.routes';
import eventRoutes from './routes/event.routes';
import bookingRoutes from './routes/booking.routes';
import { authenticate } from './middleware/auth.middleware';
import { bookTicketsHandler } from './controllers/booking.controller';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Public auth routes
app.use('/api/auth', authRoutes);

// Protected event routes (GET, POST, PUT, DELETE /api/events/*)
app.use('/api/events', eventRoutes);

// Book tickets — POST /api/events/:id/book
// Mounted directly so it doesn't conflict with event routes
app.post(
  '/api/events/:id/book',
  authenticate,
  [body('tickets').isInt({ min: 1 }).withMessage('Tickets must be a whole number of at least 1.')],
  bookTicketsHandler
);

// Booking management routes — /api/bookings/me and /api/bookings/:id/cancel
app.use('/api/bookings', bookingRoutes);

export default app;
