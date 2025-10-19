import { Response } from 'express';
import { ApiResponse, PaginatedResponse } from '../types';

export class ResponseUtils {
  /**
   * Send a success response
   */
  static success<T>(
    res: Response,
    data?: T,
    message?: string,
    statusCode: number = 200
  ): Response {
    const response: ApiResponse<T> = {
      success: true,
      data: data as T,
      message: message || 'Success',
    };

    return res.status(statusCode).json(response);
  }

  /**
   * Send an error response
   */
  static error(
    res: Response,
    error: string,
    statusCode: number = 400,
    data?: any
  ): Response {
    const response: ApiResponse = {
      success: false,
      error,
      data,
    };

    return res.status(statusCode).json(response);
  }

  /**
   * Send a paginated response
   */
  static paginated<T>(
    res: Response,
    data: T[],
    totalItems: number,
    currentPage: number,
    limit: number,
    message?: string,
    statusCode: number = 200
  ): Response {
    const totalPages = Math.ceil(totalItems / limit);
    const hasNextPage = currentPage < totalPages;
    const hasPrevPage = currentPage > 1;

    const paginatedData: PaginatedResponse<T> = {
      data,
      totalItems,
      totalPages,
      currentPage,
      hasNextPage,
      hasPrevPage,
    };

    const response: ApiResponse<PaginatedResponse<T>> = {
      success: true,
      data: paginatedData,
      message: message || 'Success',
    };

    return res.status(statusCode).json(response);
  }

  /**
   * Send a created response
   */
  static created<T>(res: Response, data: T, message?: string): Response {
    return this.success(res, data, message, 201);
  }

  /**
   * Send a no content response
   */
  static noContent(res: Response): Response {
    return res.status(204).send();
  }

  /**
   * Send an unauthorized response
   */
  static unauthorized(res: Response, message: string = 'Unauthorized'): Response {
    return this.error(res, message, 401);
  }

  /**
   * Send a forbidden response
   */
  static forbidden(res: Response, message: string = 'Forbidden'): Response {
    return this.error(res, message, 403);
  }

  /**
   * Send a not found response
   */
  static notFound(res: Response, message: string = 'Resource not found'): Response {
    return this.error(res, message, 404);
  }

  /**
   * Send a conflict response
   */
  static conflict(res: Response, message: string = 'Conflict'): Response {
    return this.error(res, message, 409);
  }

  /**
   * Send an internal server error response
   */
  static internalError(res: Response, message: string = 'Internal server error'): Response {
    return this.error(res, message, 500);
  }
}