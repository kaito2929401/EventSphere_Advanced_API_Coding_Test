import { Request, Response } from 'express';
import { User } from '../models';
import { AuthUtils } from '../utils/auth';
import { ResponseUtils } from '../utils/response';
import { SignupInput, LoginInput } from '../utils/validation';

export class AuthController {
  /**
   * Register a new user
   */
  static async signup(req: Request, res: Response): Promise<void> {
    try {
      const { username, email, password }: SignupInput = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ email }, { username }]
      });

      if (existingUser) {
        const field = existingUser.email === email ? 'email' : 'username';
        ResponseUtils.conflict(res, `User with this ${field} already exists`);
        return;
      }

      // Hash password
      const passwordHash = await AuthUtils.hashPassword(password);

      // Create user
      const user = new User({
        username,
        email,
        passwordHash,
      });

      await user.save();

      // Generate JWT token
      const token = AuthUtils.generateToken({
        userId: user._id.toString(),
        username: user.username,
        email: user.email,
      });

      ResponseUtils.created(res, {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          createdAt: user.createdAt,
        },
        token,
      }, 'User registered successfully');

    } catch (error) {
      console.error('Signup error:', error);
      ResponseUtils.internalError(res, 'Failed to register user');
    }
  }

  /**
   * Authenticate user and return JWT token
   */
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password }: LoginInput = req.body;

      // Find user by email
      const user = await User.findOne({ email });
      if (!user) {
        ResponseUtils.unauthorized(res, 'Invalid email or password');
        return;
      }

      // Verify password
      const isPasswordValid = await AuthUtils.comparePassword(password, user.passwordHash);
      if (!isPasswordValid) {
        ResponseUtils.unauthorized(res, 'Invalid email or password');
        return;
      }

      // Generate JWT token
      const token = AuthUtils.generateToken({
        userId: user._id.toString(),
        username: user.username,
        email: user.email,
      });

      ResponseUtils.success(res, {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          createdAt: user.createdAt,
        },
        token,
      }, 'Login successful');

    } catch (error) {
      console.error('Login error:', error);
      ResponseUtils.internalError(res, 'Failed to authenticate user');
    }
  }

  /**
   * Get current user profile
   */
  static async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      
      if (!userId) {
        ResponseUtils.unauthorized(res, 'User not authenticated');
        return;
      }

      const user = await User.findById(userId);
      if (!user) {
        ResponseUtils.notFound(res, 'User not found');
        return;
      }

      ResponseUtils.success(res, {
        id: user._id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      }, 'Profile retrieved successfully');

    } catch (error) {
      console.error('Get profile error:', error);
      ResponseUtils.internalError(res, 'Failed to retrieve profile');
    }
  }
}