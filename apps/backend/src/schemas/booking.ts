import { z } from 'zod';

export const createBookingSchema = z.object({
  hotelId: z.string().min(1, 'Hotel ID is required'),
  roomId: z.string().min(1, 'Room ID is required'),
  checkIn: z.string().datetime('Invalid check-in date'),
  checkOut: z.string().datetime('Invalid check-out date'),
  guests: z.number().int().positive().max(10, 'Maximum 10 guests allowed'),
  specialRequests: z.string().optional(),
});

export const updateBookingSchema = z.object({
  checkIn: z.string().datetime('Invalid check-in date').optional(),
  checkOut: z.string().datetime('Invalid check-out date').optional(),
  guests: z.number().int().positive().max(10).optional(),
  specialRequests: z.string().optional(),
  status: z.enum(['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED']).optional(),
});

export const bookingQuerySchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED']).optional(),
  checkIn: z.string().datetime().optional(),
  checkOut: z.string().datetime().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingInput = z.infer<typeof updateBookingSchema>;
export type BookingQueryInput = z.infer<typeof bookingQuerySchema>;
