import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { validateQuery } from '../middleware/validation';
import { authenticate, requireAdmin } from '../middleware/auth';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

// Report query schemas
const reportQuerySchema = z.object({
  period: z.enum(['day', 'week', 'month', 'quarter', 'year']).default('month'),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  groupBy: z.enum(['hotel', 'room', 'user', 'date', 'status']).optional(),
  hotelId: z.string().optional(),
  userId: z.string().optional(),
});

const financialReportSchema = z.object({
  period: z.enum(['day', 'week', 'month', 'quarter', 'year']).default('month'),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  includeRefunds: z.boolean().default(true),
});

// Get comprehensive dashboard report
router.get('/dashboard', authenticate, requireAdmin, validateQuery(reportQuerySchema), async (req, res) => {
  try {
    const { period = 'month', startDate, endDate } = req.query;
    
    // Calculate date range
    const now = new Date();
    let start: Date, end: Date;
    
    switch (period) {
      case 'day':
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        break;
      case 'week':
        start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        end = now;
        break;
      case 'month':
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = now;
        break;
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3);
        start = new Date(now.getFullYear(), quarter * 3, 1);
        end = now;
        break;
      case 'year':
        start = new Date(now.getFullYear(), 0, 1);
        end = now;
        break;
      default:
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = now;
    }

    if (startDate) start = new Date(startDate as string);
    if (endDate) end = new Date(endDate as string);

    // Get comprehensive dashboard data
    const [
      totalRevenue,
      totalBookings,
      totalUsers,
      totalHotels,
      revenueByDate,
      topPerformingHotels,
      userGrowth,
      bookingStatusDistribution,
      averageRating,
      popularDestinations
    ] = await Promise.all([
      // Total revenue
      prisma.payment.aggregate({
        where: {
          status: 'COMPLETED',
          createdAt: { gte: start, lte: end }
        },
        _sum: { amount: true }
      }),

      // Total bookings
      prisma.booking.count({
        where: {
          createdAt: { gte: start, lte: end }
        }
      }),

      // Total users
      prisma.user.count({
        where: {
          createdAt: { gte: start, lte: end }
        }
      }),

      // Total hotels
      prisma.hotel.count({
        where: {
          createdAt: { gte: start, lte: end }
        }
      }),

      // Revenue by date
      prisma.payment.groupBy({
        by: ['createdAt'],
        where: {
          status: 'COMPLETED',
          createdAt: { gte: start, lte: end }
        },
        _sum: { amount: true },
        orderBy: { createdAt: 'asc' }
      }),

      // Top performing hotels
      prisma.hotel.findMany({
        take: 10,
        where: { isActive: true },
        orderBy: { rating: 'desc' },
        select: {
          id: true,
          name: true,
          city: true,
          country: true,
          rating: true,
          _count: {
            select: { bookings: true, reviews: true }
          }
        }
      }),

      // User growth over time
      prisma.user.groupBy({
        by: ['createdAt'],
        where: {
          createdAt: { gte: start, lte: end }
        },
        _count: { id: true },
        orderBy: { createdAt: 'asc' }
      }),

      // Booking status distribution
      prisma.booking.groupBy({
        by: ['status'],
        where: {
          createdAt: { gte: start, lte: end }
        },
        _count: { id: true }
      }),

      // Average rating
      prisma.review.aggregate({
        where: {
          createdAt: { gte: start, lte: end }
        },
        _avg: { rating: true }
      }),

      // Popular destinations
      prisma.hotel.groupBy({
        by: ['city', 'country'],
        where: {
          isActive: true,
          createdAt: { gte: start, lte: end }
        },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10
      })
    ]);

    res.json({
      period,
      dateRange: { start, end },
      summary: {
        totalRevenue: totalRevenue._sum.amount || 0,
        totalBookings,
        totalUsers,
        totalHotels,
        averageRating: Math.round((averageRating._avg.rating || 0) * 10) / 10
      },
      revenueByDate,
      topPerformingHotels,
      userGrowth,
      bookingStatusDistribution,
      popularDestinations
    });
  } catch (error) {
    console.error('Dashboard report error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Get financial report
router.get('/financial', authenticate, requireAdmin, validateQuery(financialReportSchema), async (req, res) => {
  try {
    const { period = 'month', startDate, endDate, includeRefunds = true } = req.query;
    
    // Calculate date range
    const now = new Date();
    let start: Date, end: Date;
    
    switch (period) {
      case 'day':
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        break;
      case 'week':
        start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        end = now;
        break;
      case 'month':
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = now;
        break;
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3);
        start = new Date(now.getFullYear(), quarter * 3, 1);
        end = now;
        break;
      case 'year':
        start = new Date(now.getFullYear(), 0, 1);
        end = now;
        break;
      default:
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = now;
    }

    if (startDate) start = new Date(startDate as string);
    if (endDate) end = new Date(endDate as string);

    // Get financial data
    const [
      totalRevenue,
      totalRefunds,
      revenueByPaymentMethod,
      revenueByHotel,
      revenueByDate,
      averageTransactionValue,
      paymentStatusDistribution
    ] = await Promise.all([
      // Total revenue
      prisma.payment.aggregate({
        where: {
          status: 'COMPLETED',
          createdAt: { gte: start, lte: end }
        },
        _sum: { amount: true }
      }),

      // Total refunds
      prisma.payment.aggregate({
        where: {
          status: 'REFUNDED',
          createdAt: { gte: start, lte: end }
        },
        _sum: { amount: true }
      }),

      // Revenue by payment method
      prisma.payment.groupBy({
        by: ['paymentMethod'],
        where: {
          status: 'COMPLETED',
          createdAt: { gte: start, lte: end }
        },
        _sum: { amount: true }
      }),

      // Revenue by hotel
      prisma.payment.groupBy({
        by: ['hotelId'],
        where: {
          status: 'COMPLETED',
          createdAt: { gte: start, lte: end }
        },
        _sum: { amount: true }
      }),

      // Revenue by date
      prisma.payment.groupBy({
        by: ['createdAt'],
        where: {
          status: 'COMPLETED',
          createdAt: { gte: start, lte: end }
        },
        _sum: { amount: true },
        orderBy: { createdAt: 'asc' }
      }),

      // Average transaction value
      prisma.payment.aggregate({
        where: {
          status: 'COMPLETED',
          createdAt: { gte: start, lte: end }
        },
        _avg: { amount: true }
      }),

      // Payment status distribution
      prisma.payment.groupBy({
        by: ['status'],
        where: {
          createdAt: { gte: start, lte: end }
        },
        _count: { id: true },
        _sum: { amount: true }
      })
    ]);

    // Calculate net revenue
    const netRevenue = (totalRevenue._sum.amount || 0) - (includeRefunds ? (totalRefunds._sum.amount || 0) : 0);

    res.json({
      period,
      dateRange: { start, end },
      summary: {
        totalRevenue: totalRevenue._sum.amount || 0,
        totalRefunds: totalRefunds._sum.amount || 0,
        netRevenue,
        averageTransactionValue: averageTransactionValue._avg.amount || 0
      },
      revenueByPaymentMethod,
      revenueByHotel,
      revenueByDate,
      paymentStatusDistribution
    });
  } catch (error) {
    console.error('Financial report error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Get hotel performance report
router.get('/hotels/performance', authenticate, requireAdmin, validateQuery(reportQuerySchema), async (req, res) => {
  try {
    const { period = 'month', startDate, endDate, hotelId } = req.query;
    
    // Calculate date range
    const now = new Date();
    let start: Date, end: Date;
    
    switch (period) {
      case 'day':
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        break;
      case 'week':
        start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        end = now;
        break;
      case 'month':
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = now;
        break;
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3);
        start = new Date(now.getFullYear(), quarter * 3, 1);
        end = now;
        break;
      case 'year':
        start = new Date(now.getFullYear(), 0, 1);
        end = now;
        break;
      default:
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = now;
    }

    if (startDate) start = new Date(startDate as string);
    if (endDate) end = new Date(endDate as string);

    // Build where clause
    const where: any = {
      createdAt: { gte: start, lte: end }
    };
    if (hotelId) where.hotelId = hotelId;

    // Get hotel performance data
    const [
      hotelPerformance,
      topHotels,
      hotelRevenue,
      hotelBookings,
      hotelRatings
    ] = await Promise.all([
      // Hotel performance overview
      prisma.hotel.findMany({
        where: { isActive: true },
        include: {
          _count: {
            select: {
              bookings: true,
              reviews: true,
              rooms: true
            }
          },
          rooms: {
            select: {
              price: true,
              type: true
            }
          }
        },
        orderBy: { rating: 'desc' }
      }),

      // Top performing hotels
      prisma.hotel.findMany({
        take: 10,
        where: { isActive: true },
        orderBy: { rating: 'desc' },
        select: {
          id: true,
          name: true,
          city: true,
          country: true,
          rating: true,
          _count: {
            select: { bookings: true, reviews: true }
          }
        }
      }),

      // Hotel revenue
      prisma.payment.groupBy({
        by: ['hotelId'],
        where: {
          status: 'COMPLETED',
          ...where
        },
        _sum: { amount: true },
        orderBy: { _sum: { amount: 'desc' } }
      }),

      // Hotel bookings
      prisma.booking.groupBy({
        by: ['hotelId'],
        where,
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } }
      }),

      // Hotel ratings
      prisma.review.groupBy({
        by: ['hotelId'],
        where,
        _avg: { rating: true },
        _count: { id: true },
        orderBy: { _avg: { rating: 'desc' } }
      })
    ]);

    res.json({
      period,
      dateRange: { start, end },
      hotelPerformance,
      topHotels,
      hotelRevenue,
      hotelBookings,
      hotelRatings
    });
  } catch (error) {
    console.error('Hotel performance report error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Get user analytics report
router.get('/users/analytics', authenticate, requireAdmin, validateQuery(reportQuerySchema), async (req, res) => {
  try {
    const { period = 'month', startDate, endDate } = req.query;
    
    // Calculate date range
    const now = new Date();
    let start: Date, end: Date;
    
    switch (period) {
      case 'day':
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        break;
      case 'week':
        start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        end = now;
        break;
      case 'month':
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = now;
        break;
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3);
        start = new Date(now.getFullYear(), quarter * 3, 1);
        end = now;
        break;
      case 'year':
        start = new Date(now.getFullYear(), 0, 1);
        end = now;
        break;
      default:
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = now;
    }

    if (startDate) start = new Date(startDate as string);
    if (endDate) end = new Date(endDate as string);

    // Get user analytics data
    const [
      userGrowth,
      userByRole,
      topUsers,
      userActivity,
      userRetention
    ] = await Promise.all([
      // User growth over time
      prisma.user.groupBy({
        by: ['createdAt'],
        where: {
          createdAt: { gte: start, lte: end }
        },
        _count: { id: true },
        orderBy: { createdAt: 'asc' }
      }),

      // Users by role
      prisma.user.groupBy({
        by: ['role'],
        where: {
          createdAt: { gte: start, lte: end }
        },
        _count: { id: true }
      }),

      // Top users by bookings
      prisma.user.findMany({
        take: 10,
        where: {
          createdAt: { gte: start, lte: end }
        },
        include: {
          _count: {
            select: { bookings: true, reviews: true }
          }
        },
        orderBy: { _count: { bookings: 'desc' } }
      }),

      // User activity
      prisma.booking.groupBy({
        by: ['userId'],
        where: {
          createdAt: { gte: start, lte: end }
        },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } }
      }),

      // User retention (users with multiple bookings)
      prisma.user.findMany({
        where: {
          createdAt: { gte: start, lte: end }
        },
        include: {
          _count: {
            select: { bookings: true }
          }
        },
        having: {
          bookings: {
            _count: { gt: 1 }
          }
        }
      })
    ]);

    res.json({
      period,
      dateRange: { start, end },
      userGrowth,
      userByRole,
      topUsers,
      userActivity,
      userRetention
    });
  } catch (error) {
    console.error('User analytics report error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Export report data
router.get('/export/:type', authenticate, requireAdmin, async (req, res) => {
  try {
    const { type } = req.params;
    const { format = 'json' } = req.query;

    let data: any;
    let filename: string;

    switch (type) {
      case 'dashboard':
        data = await getDashboardData();
        filename = 'dashboard-report';
        break;
      case 'financial':
        data = await getFinancialData();
        filename = 'financial-report';
        break;
      case 'hotels':
        data = await getHotelData();
        filename = 'hotel-performance-report';
        break;
      case 'users':
        data = await getUserData();
        filename = 'user-analytics-report';
        break;
      default:
        return res.status(400).json({
          error: 'Invalid report type',
          availableTypes: ['dashboard', 'financial', 'hotels', 'users']
        });
    }

    if (format === 'csv') {
      // Convert to CSV format
      const csv = convertToCSV(data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
      res.send(csv);
    } else {
      // Return JSON
      res.json({
        reportType: type,
        generatedAt: new Date().toISOString(),
        data
      });
    }
  } catch (error) {
    console.error('Export report error:', error);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// Helper functions for export
async function getDashboardData() {
  // Implementation for dashboard data export
  return { message: 'Dashboard data export' };
}

async function getFinancialData() {
  // Implementation for financial data export
  return { message: 'Financial data export' };
}

async function getHotelData() {
  // Implementation for hotel data export
  return { message: 'Hotel data export' };
}

async function getUserData() {
  // Implementation for user data export
  return { message: 'User data export' };
}

function convertToCSV(data: any): string {
  // Simple CSV conversion
  if (Array.isArray(data)) {
    if (data.length === 0) return '';
    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];
    
    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header];
        return typeof value === 'string' ? `"${value}"` : value;
      });
      csvRows.push(values.join(','));
    }
    
    return csvRows.join('\n');
  }
  
  return JSON.stringify(data);
}

export default router;
