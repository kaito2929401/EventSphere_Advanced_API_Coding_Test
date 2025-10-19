import { Router } from 'express';
import { authRoutes } from './authRoutes';
import { eventRoutes } from './eventRoutes';
import { bookingRoutes } from './bookingRoutes';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'EventSphere API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/events', eventRoutes);
router.use('/bookings', bookingRoutes);

export { router as apiRoutes };