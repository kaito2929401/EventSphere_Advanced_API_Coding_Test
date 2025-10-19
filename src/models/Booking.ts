import mongoose, { Schema } from 'mongoose';
import { IBooking } from '../types';

const bookingSchema = new Schema<IBooking>({
  eventId: {
    type: String,
    required: [true, 'Event ID is required'],
    ref: 'Event',
  },
  userId: {
    type: String,
    required: [true, 'User ID is required'],
    ref: 'User',
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1'],
    max: [50, 'Cannot book more than 50 tickets at once'],
    validate: {
      validator: Number.isInteger,
      message: 'Quantity must be a whole number'
    }
  },
  totalCost: {
    type: Number,
    required: [true, 'Total cost is required'],
    min: [0, 'Total cost cannot be negative'],
  },
  bookedAt: {
    type: Date,
    default: Date.now,
    required: true,
  },
}, {
  toJSON: {
    transform: function(_doc, ret) {
      delete ret['__v'];
      return ret;
    }
  }
});

// Indexes for performance
bookingSchema.index({ eventId: 1 });
bookingSchema.index({ userId: 1 });
bookingSchema.index({ bookedAt: -1 });

// Compound indexes for common query patterns
bookingSchema.index({ userId: 1, bookedAt: -1 });
bookingSchema.index({ eventId: 1, bookedAt: -1 });

// Prevent duplicate bookings (optional business rule)
bookingSchema.index({ eventId: 1, userId: 1 });

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);