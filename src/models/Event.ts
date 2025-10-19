import mongoose, { Schema } from 'mongoose';
import { IEvent } from '../types';

const eventSchema = new Schema<IEvent>({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters long'],
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  venue: {
    type: String,
    required: [true, 'Venue is required'],
    trim: true,
    maxlength: [200, 'Venue cannot exceed 200 characters'],
  },
  date: {
    type: Date,
    required: [true, 'Event date is required'],
    validate: {
      validator: function(value: Date) {
        return value > new Date();
      },
      message: 'Event date must be in the future'
    }
  },
  capacity: {
    type: Number,
    required: [true, 'Event capacity is required'],
    min: [1, 'Capacity must be at least 1'],
    max: [100000, 'Capacity cannot exceed 100,000'],
    validate: {
      validator: Number.isInteger,
      message: 'Capacity must be a whole number'
    }
  },
  price: {
    type: Number,
    required: [true, 'Event price is required'],
    min: [0, 'Price cannot be negative'],
    max: [1000000, 'Price cannot exceed 1,000,000'],
  },
  creatorId: {
    type: String,
    required: [true, 'Creator ID is required'],
    ref: 'User',
  },
}, {
  timestamps: true,
  toJSON: {
    transform: function(_doc, ret) {
      delete ret['__v'];
      return ret;
    }
  }
});

// Indexes for performance and queries
eventSchema.index({ date: 1 });
eventSchema.index({ creatorId: 1 });
eventSchema.index({ title: 'text', description: 'text', venue: 'text' });
eventSchema.index({ price: 1 });
eventSchema.index({ createdAt: -1 });

// Compound indexes for common query patterns
eventSchema.index({ date: 1, price: 1 });
eventSchema.index({ creatorId: 1, date: 1 });

export const Event = mongoose.model<IEvent>('Event', eventSchema);