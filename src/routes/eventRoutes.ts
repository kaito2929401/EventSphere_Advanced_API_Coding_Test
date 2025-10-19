import { Router } from 'express';
import { EventController } from '../controllers';
import { 
  validateBody, 
  validateQuery, 
  validateParams, 
  authenticateToken, 
  asyncHandler 
} from '../middleware';
import { 
  createEventSchema, 
  eventQuerySchema, 
  objectIdSchema 
} from '../utils/validation';
import { z } from 'zod';

const router = Router();

// Parameter validation schema
const eventIdSchema = z.object({
  id: objectIdSchema,
});

/**
 * @route   POST /api/events
 * @desc    Create a new event
 * @access  Private
 */
router.post(
  '/',
  authenticateToken,
  validateBody(createEventSchema),
  asyncHandler(EventController.createEvent)
);

/**
 * @route   GET /api/events
 * @desc    Get all events with pagination and filtering
 * @access  Public
 */
router.get(
  '/',
  validateQuery(eventQuerySchema),
  asyncHandler(EventController.getEvents)
);

/**
 * @route   GET /api/events/:id
 * @desc    Get a single event by ID
 * @access  Public
 */
router.get(
  '/:id',
  validateParams(eventIdSchema),
  asyncHandler(EventController.getEventById)
);

/**
 * @route   GET /api/events/:id/analytics
 * @desc    Get event analytics (only for event creator)
 * @access  Private
 */
router.get(
  '/:id/analytics',
  authenticateToken,
  validateParams(eventIdSchema),
  asyncHandler(EventController.getEventAnalytics)
);

/**
 * @route   PUT /api/events/:id
 * @desc    Update an event (only for event creator)
 * @access  Private
 */
router.put(
  '/:id',
  authenticateToken,
  validateParams(eventIdSchema),
  validateBody(createEventSchema.partial()),
  asyncHandler(EventController.updateEvent)
);

/**
 * @route   DELETE /api/events/:id
 * @desc    Delete an event (only for event creator)
 * @access  Private
 */
router.delete(
  '/:id',
  authenticateToken,
  validateParams(eventIdSchema),
  asyncHandler(EventController.deleteEvent)
);

export { router as eventRoutes };