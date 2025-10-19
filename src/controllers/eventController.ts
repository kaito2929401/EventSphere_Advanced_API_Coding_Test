import { Request, Response } from 'express';
import { Event, Booking } from '../models';
import { ResponseUtils } from '../utils/response';
import { CreateEventInput, EventQuery } from '../utils/validation';
import { EventAnalytics } from '../types';

export class EventController {
  /**
   * Create a new event
   */
  static async createEvent(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        ResponseUtils.unauthorized(res, 'User not authenticated');
        return;
      }

      const eventData: CreateEventInput = req.body;

      const event = new Event({
        ...eventData,
        date: new Date(eventData.date),
        creatorId: userId,
      });

      await event.save();

      ResponseUtils.created(res, {
        id: event._id,
        title: event.title,
        description: event.description,
        venue: event.venue,
        date: event.date,
        capacity: event.capacity,
        price: event.price,
        creatorId: event.creatorId,
        createdAt: event.createdAt,
      }, 'Event created successfully');

    } catch (error) {
      console.error('Create event error:', error);
      ResponseUtils.internalError(res, 'Failed to create event');
    }
  }

  /**
   * Get all events with pagination and filtering
   */
  static async getEvents(req: Request, res: Response): Promise<void> {
    try {
      const { page, limit, search, sort }: EventQuery = req.query as any;

      // Build query
      const query: any = {
        date: { $gte: new Date() }, // Only future events
      };

      // Add search functionality
      if (search) {
        query.$text = { $search: search };
      }

      // Build sort object
      let sortObj: any = {};
      switch (sort) {
        case 'date_asc':
          sortObj = { date: 1 };
          break;
        case 'date_desc':
          sortObj = { date: -1 };
          break;
        case 'price_asc':
          sortObj = { price: 1 };
          break;
        case 'price_desc':
          sortObj = { price: -1 };
          break;
        default:
          sortObj = { date: 1 };
      }

      // Calculate pagination
      const skip = (page - 1) * limit;

      // Execute queries
      const [events, totalEvents] = await Promise.all([
        Event.find(query)
          .sort(sortObj)
          .skip(skip)
          .limit(limit)
          .lean(),
        Event.countDocuments(query),
      ]);

      // Get booking counts for each event
      const eventsWithBookings = await Promise.all(
        events.map(async (event) => {
          const bookings = await Booking.aggregate([
            { $match: { eventId: event._id.toString() } },
            { $group: { _id: null, totalBooked: { $sum: '$quantity' } } }
          ]);

          const totalBooked = bookings[0]?.totalBooked || 0;
          const availableSeats = event.capacity - totalBooked;

          return {
            ...event,
            totalBooked,
            availableSeats,
          };
        })
      );

      ResponseUtils.paginated(
        res,
        eventsWithBookings,
        totalEvents,
        page,
        limit,
        'Events retrieved successfully'
      );

    } catch (error) {
      console.error('Get events error:', error);
      ResponseUtils.internalError(res, 'Failed to retrieve events');
    }
  }

  /**
   * Get a single event by ID
   */
  static async getEventById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const event = await Event.findById(id);
      if (!event) {
        ResponseUtils.notFound(res, 'Event not found');
        return;
      }

      // Get booking statistics
      const bookings = await Booking.aggregate([
        { $match: { eventId: id } },
        { $group: { _id: null, totalBooked: { $sum: '$quantity' } } }
      ]);

      const totalBooked = bookings[0]?.totalBooked || 0;
      const availableSeats = event.capacity - totalBooked;

      ResponseUtils.success(res, {
        id: event._id,
        title: event.title,
        description: event.description,
        venue: event.venue,
        date: event.date,
        capacity: event.capacity,
        price: event.price,
        creatorId: event.creatorId,
        createdAt: event.createdAt,
        updatedAt: event.updatedAt,
        totalBooked,
        availableSeats,
      }, 'Event retrieved successfully');

    } catch (error) {
      console.error('Get event by ID error:', error);
      ResponseUtils.internalError(res, 'Failed to retrieve event');
    }
  }

  /**
   * Get event analytics (only for event creator)
   */
  static async getEventAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        ResponseUtils.unauthorized(res, 'User not authenticated');
        return;
      }

      // Check if event exists and user is the creator
      const event = await Event.findById(id);
      if (!event) {
        ResponseUtils.notFound(res, 'Event not found');
        return;
      }

      if (event.creatorId !== userId) {
        ResponseUtils.forbidden(res, 'Only event creator can access analytics');
        return;
      }

      // Calculate analytics
      const bookings = await Booking.aggregate([
        { $match: { eventId: id } },
        {
          $group: {
            _id: null,
            totalTicketsSold: { $sum: '$quantity' },
            totalRevenue: { $sum: '$totalCost' }
          }
        }
      ]);

      const analytics: EventAnalytics = {
        totalTicketsSold: bookings[0]?.totalTicketsSold || 0,
        totalRevenue: bookings[0]?.totalRevenue || 0,
        remainingCapacity: event.capacity - (bookings[0]?.totalTicketsSold || 0),
      };

      ResponseUtils.success(res, analytics, 'Event analytics retrieved successfully');

    } catch (error) {
      console.error('Get event analytics error:', error);
      ResponseUtils.internalError(res, 'Failed to retrieve event analytics');
    }
  }

  /**
   * Update an event (only for event creator)
   */
  static async updateEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;
      const updateData: Partial<CreateEventInput> = req.body;

      if (!userId) {
        ResponseUtils.unauthorized(res, 'User not authenticated');
        return;
      }

      // Check if event exists and user is the creator
      const event = await Event.findById(id);
      if (!event) {
        ResponseUtils.notFound(res, 'Event not found');
        return;
      }

      if (event.creatorId !== userId) {
        ResponseUtils.forbidden(res, 'Only event creator can update this event');
        return;
      }

      // Update event
      const updatedEvent = await Event.findByIdAndUpdate(
        id,
        { ...updateData, date: updateData.date ? new Date(updateData.date) : event.date },
        { new: true, runValidators: true }
      );

      ResponseUtils.success(res, updatedEvent, 'Event updated successfully');

    } catch (error) {
      console.error('Update event error:', error);
      ResponseUtils.internalError(res, 'Failed to update event');
    }
  }

  /**
   * Delete an event (only for event creator)
   */
  static async deleteEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        ResponseUtils.unauthorized(res, 'User not authenticated');
        return;
      }

      // Check if event exists and user is the creator
      const event = await Event.findById(id);
      if (!event) {
        ResponseUtils.notFound(res, 'Event not found');
        return;
      }

      if (event.creatorId !== userId) {
        ResponseUtils.forbidden(res, 'Only event creator can delete this event');
        return;
      }

      // Check if there are any bookings
      const bookingCount = await Booking.countDocuments({ eventId: id });
      if (bookingCount > 0) {
        ResponseUtils.conflict(res, 'Cannot delete event with existing bookings');
        return;
      }

      await Event.findByIdAndDelete(id);

      ResponseUtils.success(res, null, 'Event deleted successfully');

    } catch (error) {
      console.error('Delete event error:', error);
      ResponseUtils.internalError(res, 'Failed to delete event');
    }
  }
}