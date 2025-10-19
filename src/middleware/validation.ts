import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ResponseUtils } from '../utils/response';

/**
 * Middleware factory for validating request body using Zod schemas
 */
export const validateBody = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedData = schema.parse(req.body);
      req.body = validatedData;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        ResponseUtils.error(res, 'Validation failed', 400, {
          errors: errorMessages,
        });
      } else {
        ResponseUtils.error(res, 'Invalid request data', 400);
      }
    }
  };
};

/**
 * Middleware factory for validating query parameters using Zod schemas
 */
export const validateQuery = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedQuery = schema.parse(req.query);
      req.query = validatedQuery as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        ResponseUtils.error(res, 'Query validation failed', 400, {
          errors: errorMessages,
        });
      } else {
        ResponseUtils.error(res, 'Invalid query parameters', 400);
      }
    }
  };
};

/**
 * Middleware factory for validating route parameters using Zod schemas
 */
export const validateParams = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedParams = schema.parse(req.params);
      req.params = validatedParams;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        ResponseUtils.error(res, 'Parameter validation failed', 400, {
          errors: errorMessages,
        });
      } else {
        ResponseUtils.error(res, 'Invalid route parameters', 400);
      }
    }
  };
};