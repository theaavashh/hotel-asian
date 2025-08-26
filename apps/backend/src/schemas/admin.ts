import { z } from 'zod';

export const adminLoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export const createUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  phone: z.string().optional(),
  role: z.enum(['USER', 'HOTEL_MANAGER', 'ADMIN']).default('USER'),
});

export const updateUserSchema = createUserSchema.partial().omit({ password: true });

export const dashboardQuerySchema = z.object({
  period: z.enum(['today', 'week', 'month', 'year']).default('month'),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

export const settingsUpdateSchema = z.object({
  companyName: z.string().min(2),
  companyDescription: z.string(),
  email: z.string().email(),
  phone: z.string(),
  address: z.string(),
  city: z.string(),
  country: z.string(),
  zipCode: z.string(),
  facebook: z.string(),
  instagram: z.string(),
  workingHours: z.string(),
  timezone: z.string(),
  currency: z.string(),
  logo: z.string().optional(),
});

export const analyticsQuerySchema = z.object({
  period: z.enum(['day', 'week', 'month', 'year']).default('month'),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  groupBy: z.enum(['hotel', 'room', 'user', 'date']).optional(),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type DashboardQueryInput = z.infer<typeof dashboardQuerySchema>;
export type SettingsUpdateInput = z.infer<typeof settingsUpdateSchema>;
export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;
