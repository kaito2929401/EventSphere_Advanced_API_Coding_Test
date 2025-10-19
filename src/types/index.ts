import { Document } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IEvent extends Document {
  title: string;
  description?: string;
  venue: string;
  date: Date;
  capacity: number;
  price: number;
  creatorId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IBooking extends Document {
  eventId: string;
  userId: string;
  quantity: number;
  totalCost: number;
  bookedAt: Date;
}

export interface JWTPayload {
  userId: string;
  username: string;
  email: string;
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
}

export interface EventQuery extends PaginationQuery {
  search?: string;
  sort?: 'date_asc' | 'date_desc' | 'price_asc' | 'price_desc';
}

export interface EventAnalytics {
  totalTicketsSold: number;
  totalRevenue: number;
  remainingCapacity: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}