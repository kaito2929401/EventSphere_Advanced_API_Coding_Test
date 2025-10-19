import { z } from 'zod';

// User validation schemas
export const signupSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters long')
    .max(30, 'Username cannot exceed 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain alphanumeric characters and underscores'),
  email: z
    .string()
    .email('Please provide a valid email address')
    .toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
      'Password must include uppercase, lowercase, number, and special character'),
});

export const loginSchema = z.object({
  email: z
    .string()
    .email('Please provide a valid email address')
    .toLowerCase(),
  password: z
    .string()
    .min(1, 'Password is required'),
});

// Event validation schemas
export const createEventSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters long')
    .max(200, 'Title cannot exceed 200 characters')
    .trim(),
  description: z
    .string()
    .max(500, 'Description cannot exceed 500 characters')
    .trim()
    .optional(),
  venue: z
    .string()
    .min(1, 'Venue is required')
    .max(200, 'Venue cannot exceed 200 characters')
    .trim(),
  date: z
    .string()
    .datetime('Invalid date format. Use ISO 8601 format')
    .refine((date) => new Date(date) > new Date(), {
      message: 'Event date must be in the future',
    }),
  capacity: z
    .number()
    .int('Capacity must be a whole number')
    .min(1, 'Capacity must be at least 1')
    .max(100000, 'Capacity cannot exceed 100,000'),
  price: z
    .number()
    .min(0, 'Price cannot be negative')
    .max(1000000, 'Price cannot exceed 1,000,000'),
});

// Booking validation schemas
export const createBookingSchema = z.object({
  eventId: z
    .string()
    .min(1, 'Event ID is required'),
  quantity: z
    .number()
    .int('Quantity must be a whole number')
    .min(1, 'Quantity must be at least 1')
    .max(50, 'Cannot book more than 50 tickets at once'),
});

// Query validation schemas
export const paginationSchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => val ? parseInt(val, 10) : 1)
    .refine((val) => val > 0, 'Page must be greater than 0'),
  limit: z
    .string()
    .optional()
    .transform((val) => val ? parseInt(val, 10) : 10)
    .refine((val) => val > 0 && val <= 100, 'Limit must be between 1 and 100'),
});

export const eventQuerySchema = paginationSchema.extend({
  search: z
    .string()
    .trim()
    .optional(),
  sort: z
    .enum(['date_asc', 'date_desc', 'price_asc', 'price_desc'])
    .optional()
    .default('date_asc'),
});

// MongoDB ObjectId validation
export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId format');

// Type exports
export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type PaginationQuery = z.infer<typeof paginationSchema>;
export type EventQuery = z.infer<typeof eventQuerySchema>;