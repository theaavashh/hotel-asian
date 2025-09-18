import { z } from 'zod';

export const bookingSchema = z.object({
  // Step 1: Dates and Guests
  checkIn: z.string().min(1, 'Check-in date is required'),
  checkOut: z.string().min(1, 'Check-out date is required'),
  guests: z.string().min(1, 'Number of guests is required'),
  
  // Step 2: Personal Details
  fullName: z.string()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must be less than 100 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Full name can only contain letters and spaces'),
  
  address: z.string()
    .min(10, 'Address must be at least 10 characters')
    .max(500, 'Address must be less than 500 characters'),
  
  contactNumber: z.string()
    .min(10, 'Contact number must be at least 10 digits')
    .max(15, 'Contact number must be less than 15 digits')
    .regex(/^[0-9+\-\s()]+$/, 'Contact number can only contain numbers, +, -, spaces, and parentheses'),
  
  email: z.string()
    .email('Please enter a valid email address')
    .max(100, 'Email must be less than 100 characters'),
  
  idType: z.string()
    .min(1, 'ID type is required')
    .refine((val) => ['passport', 'driving_license', 'national_id', 'other'].includes(val), {
      message: 'Please select a valid ID type'
    }),
  
  idNumber: z.string()
    .min(3, 'ID number must be at least 3 characters')
    .max(50, 'ID number must be less than 50 characters')
    .regex(/^[a-zA-Z0-9]+$/, 'ID number can only contain letters and numbers')
}).refine((data) => {
  // Custom validation: check-out date must be after check-in date
  const checkInDate = new Date(data.checkIn);
  const checkOutDate = new Date(data.checkOut);
  return checkOutDate > checkInDate;
}, {
  message: 'Check-out date must be after check-in date',
  path: ['checkOut']
});

export type BookingFormData = z.infer<typeof bookingSchema>;


