import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Event, Booking } from '../models';
import { ResponseUtils } from '../utils/response';
import { CreateBookingInput, PaginationQuery } from '../utils/validation';

export class BookingController {
  /**
   * Create a new booking
   */
  static async createBooking(req: Request, res: Response): Promise<void> {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const userId = req.user?.userId;
      if (!userId) {
        ResponseUtils.unauthorized(res, 'User not authenticated');
        return;
      }

      const { eventId, quantity }: CreateBookingInput = req.body;

      // Check if event exists and is in the future
      const event = await Event.findById(eventId).session(session);
      if (!event) {
        await session.abortTransaction();
        ResponseUtils.notFound(res, 'Event not found');
        return;
      }

      if (event.date <= new Date()) {
        await session.abortTransaction();
        ResponseUtils.error(res, 'Cannot book tickets for past events', 400);
        return;
      }

      // Calculate current bookings for this event
      const currentBookings = await Booking.aggregate([
        { $match: { eventId: eventId } },
        { $group: { _id: null, totalBooked: { $sum: '$quantity' } } }
      ]).session(session);

      const totalBooked = currentBookings[0]?.totalBooked || 0;
      const availableSeats = event.capacity - totalBooked;

      // Check if enough seats are available
      if (quantity > availableSeats) {
        await session.abortTransaction();
        ResponseUtils.error(res, `Only ${availableSeats} seats available`, 400);
        return;
      }

      // Check if user already has a booking for this event (optional business rule)
      const existingBooking = await Booking.findOne({ 
        eventId, 
        userId 
      }).session(session);

      if (existingBooking) {
        await session.abortTransaction();
        ResponseUtils.conflict(res, 'You already have a booking for this event');
        return;
      }

      // Calculate total cost
      const totalCost = event.price * quantity;

      // Create booking
      const booking = new Booking({
        eventId,
        userId,
        quantity,
        totalCost,
        bookedAt: new Date(),
      });

      await booking.save({ session });

      // Commit transaction
      await session.commitTransaction();

      ResponseUtils.created(res, {
        id: booking._id,
        eventId: booking.eventId,
        eventTitle: event.title,
        quantity: booking.quantity,
        totalCost: booking.totalCost,
        bookedAt: booking.bookedAt,
      }, 'Booking created successfully');

    } catch (error) {
      await session.abortTransaction();
      console.error('Create booking error:', error);
      ResponseUtils.internalError(res, 'Failed to create booking');
    } finally {
      session.endSession();
    }
  }

  /**
   * Get all bookings for the authenticated user
   */
  static async getUserBookings(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        ResponseUtils.unauthorized(res, 'User not authenticated');
        return;
      }

      const { page, limit }: PaginationQuery = req.query as any;

      // Calculate pagination
      const skip = (page - 1) * limit;

      // Get bookings with event details
      const [bookings, totalBookings] = await Promise.all([
        Booking.aggregate([
          { $match: { userId } },
          { $sort: { bookedAt: -1 } },
          { $skip: skip },
          { $limit: limit },
          {
            $lookup: {
              from: 'events',
              localField: 'eventId',
              foreignField: '_id',
              as: 'event'
            }
          },
          { $unwind: '$event' },
          {
            $project: {
              _id: 1,
              eventId: 1,
              eventTitle: '$event.title',
              eventDate: '$event.date',
              eventVenue: '$event.venue',
              quantity: 1,
              totalCost: 1,
              bookedAt: 1,
            }
          }
        ]),
        Booking.countDocuments({ userId }),
      ]);

      ResponseUtils.paginated(
        res,
        bookings,
        totalBookings,
        page,
        limit,
        'Bookings retrieved successfully'
      );

    } catch (error) {
      console.error('Get user bookings error:', error);
      ResponseUtils.internalError(res, 'Failed to retrieve bookings');
    }
  }

  /**
   * Get a specific booking by ID
   */
  static async getBookingById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        ResponseUtils.unauthorized(res, 'User not authenticated');
        return;
      }

      // Get booking with event details
      const booking = await Booking.aggregate([
        { 
          $match: { 
            _id: new mongoose.Types.ObjectId(id),
            userId: userId 
          } 
        },
        {
          $lookup: {
            from: 'events',
            localField: 'eventId',
            foreignField: '_id',
            as: 'event'
          }
        },
        { $unwind: '$event' },
        {
          $project: {
            _id: 1,
            eventId: 1,
            eventTitle: '$event.title',
            eventDescription: '$event.description',
            eventDate: '$event.date',
            eventVenue: '$event.venue',
            quantity: 1,
            totalCost: 1,
            bookedAt: 1,
          }
        }
      ]);

      if (!booking || booking.length === 0) {
        ResponseUtils.notFound(res, 'Booking not found');
        return;
      }

      ResponseUtils.success(res, booking[0], 'Booking retrieved successfully');

    } catch (error) {
      console.error('Get booking by ID error:', error);
      ResponseUtils.internalError(res, 'Failed to retrieve booking');
    }
  }

  /**
   * Cancel a booking (delete)
   */
  static async cancelBooking(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        ResponseUtils.unauthorized(res, 'User not authenticated');
        return;
      }

      // Find booking
      const booking = await Booking.findOne({ _id: id, userId });
      if (!booking) {
        ResponseUtils.notFound(res, 'Booking not found');
        return;
      }

      // Check if event is in the future (allow cancellation only for future events)
      const event = await Event.findById(booking.eventId);
      if (!event) {
        ResponseUtils.notFound(res, 'Associated event not found');
        return;
      }

      if (event.date <= new Date()) {
        ResponseUtils.error(res, 'Cannot cancel booking for past events', 400);
        return;
      }

      // Delete booking
      await Booking.findByIdAndDelete(id);

      ResponseUtils.success(res, null, 'Booking cancelled successfully');

    } catch (error) {
      console.error('Cancel booking error:', error);
      ResponseUtils.internalError(res, 'Failed to cancel booking');
    }
  }

  /**
   * Get booking statistics for an event (for event creators)
   */
  static async getEventBookings(req: Request, res: Response): Promise<void> {
    try {
      const { eventId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        ResponseUtils.unauthorized(res, 'User not authenticated');
        return;
      }

      // Check if user is the event creator
      const event = await Event.findById(eventId);
      if (!event) {
        ResponseUtils.notFound(res, 'Event not found');
        return;
      }

      if (event.creatorId !== userId) {
        ResponseUtils.forbidden(res, 'Only event creator can view bookings');
        return;
      }

      const { page, limit }: PaginationQuery = req.query as any;
      const skip = (page - 1) * limit;

      // Get bookings with user details
      const [bookings, totalBookings] = await Promise.all([
        Booking.aggregate([
          { $match: { eventId } },
          { $sort: { bookedAt: -1 } },
          { $skip: skip },
          { $limit: limit },
          {
            $lookup: {
              from: 'users',
              localField: 'userId',
              foreignField: '_id',
              as: 'user'
            }
          },
          { $unwind: '$user' },
          {
            $project: {
              _id: 1,
              userId: 1,
              username: '$user.username',
              email: '$user.email',
              quantity: 1,
              totalCost: 1,
              bookedAt: 1,
            }
          }
        ]),
        Booking.countDocuments({ eventId }),
      ]);

      ResponseUtils.paginated(
        res,
        bookings,
        totalBookings,
        page,
        limit,
        'Event bookings retrieved successfully'
      );

    } catch (error) {
      console.error('Get event bookings error:', error);
      ResponseUtils.internalError(res, 'Failed to retrieve event bookings');
    }
  }
}