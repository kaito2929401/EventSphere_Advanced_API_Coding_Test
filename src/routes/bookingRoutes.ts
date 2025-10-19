import { Router } from 'express';
import { BookingController } from '../controllers';
import { 
  validateBody, 
  validateQuery, 
  validateParams, 
  authenticateToken, 
  asyncHandler,
  bookingLimiter 
} from '../middleware';
import { 
  createBookingSchema, 
  paginationSchema,
  objectIdSchema 
} from '../utils/validation';
import { z } from 'zod';

const router = Router();

// Parameter validation schemas
const bookingIdSchema = z.object({
  id: objectIdSchema,
});

const eventIdSchema = z.object({
  eventId: objectIdSchema,
});

/**
 * @route   POST /api/bookings
 * @desc    Create a new booking
 * @access  Private
 */
router.post(
  '/',
  authenticateToken,
  bookingLimiter,
  validateBody(createBookingSchema),
  asyncHandler(BookingController.createBooking)
);

/**
 * @route   GET /api/bookings
 * @desc    Get all bookings for the authenticated user
 * @access  Private
 */
router.get(
  '/',
  authenticateToken,
  validateQuery(paginationSchema),
  asyncHandler(BookingController.getUserBookings)
);

/**
 * @route   GET /api/bookings/:id
 * @desc    Get a specific booking by ID
 * @access  Private
 */
router.get(
  '/:id',
  authenticateToken,
  validateParams(bookingIdSchema),
  asyncHandler(BookingController.getBookingById)
);

/**
 * @route   DELETE /api/bookings/:id
 * @desc    Cancel a booking
 * @access  Private
 */
router.delete(
  '/:id',
  authenticateToken,
  validateParams(bookingIdSchema),
  asyncHandler(BookingController.cancelBooking)
);

/**
 * @route   GET /api/bookings/event/:eventId
 * @desc    Get booking statistics for an event (for event creators)
 * @access  Private
 */
router.get(
  '/event/:eventId',
  authenticateToken,
  validateParams(eventIdSchema),
  validateQuery(paginationSchema),
  asyncHandler(BookingController.getEventBookings)
);

export { router as bookingRoutes };