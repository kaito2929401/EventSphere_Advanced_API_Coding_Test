import { Router } from 'express';
import { AuthController } from '../controllers';
import { validateBody, authenticateToken, asyncHandler, authLimiter } from '../middleware';
import { signupSchema, loginSchema } from '../utils/validation';

const router = Router();

/**
 * @route   POST /api/auth/signup
 * @desc    Register a new user
 * @access  Public
 */
router.post(
  '/signup',
  authLimiter,
  validateBody(signupSchema),
  asyncHandler(AuthController.signup)
);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and return JWT token
 * @access  Public
 */
router.post(
  '/login',
  authLimiter,
  validateBody(loginSchema),
  asyncHandler(AuthController.login)
);

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get(
  '/profile',
  authenticateToken,
  asyncHandler(AuthController.getProfile)
);

export { router as authRoutes };