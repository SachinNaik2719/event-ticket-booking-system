import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import {
  getMyBookingsHandler,
  cancelBookingHandler,
} from '../controllers/booking.controller';

const router = Router();

router.use(authenticate);

// GET /api/bookings/me
router.get('/me', getMyBookingsHandler);

// POST /api/bookings/:id/cancel
router.post('/:id/cancel', cancelBookingHandler);

export default router;
