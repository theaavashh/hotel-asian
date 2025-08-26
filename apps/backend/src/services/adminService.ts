import { PrismaClient } from '@prisma/client';
import { DashboardQueryParams, DashboardData } from '../types/admin';

export class AdminService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  async getDashboardData(params: DashboardQueryParams): Promise<DashboardData> {
    const { period = 'month', startDate, endDate } = params;
    
    // Calculate date range
    const { start, end } = this.calculateDateRange(period, startDate, endDate);

    // Get dashboard statistics
    const [
      totalUsers,
      totalHotels,
      totalBookings,
      recentBookings,
      recentUsers,
      topHotels
    ] = await Promise.all([
      this.getTotalUsers(),
      this.getTotalHotels(),
      this.getTotalBookings(start, end),
      this.getRecentBookings(),
      this.getRecentUsers(),
      this.getTopHotels()
    ]);

    return {
      period,
      dateRange: { start, end },
      statistics: {
        totalUsers,
        totalHotels,
        totalBookings,
      },
      recentBookings,
      recentUsers,
      topHotels,
    };
  }

  private calculateDateRange(period: string, startDate?: string, endDate?: string) {
    const now = new Date();
    let start: Date, end: Date;
    
    switch (period) {
      case 'today':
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
      case 'year':
        start = new Date(now.getFullYear(), 0, 1);
        end = now;
        break;
      default:
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = now;
    }

    if (startDate) start = new Date(startDate);
    if (endDate) end = new Date(endDate);

    return { start, end };
  }

  private async getTotalUsers(): Promise<number> {
    return this.prisma.user.count();
  }

  private async getTotalHotels(): Promise<number> {
    return this.prisma.hotel.count({ where: { isActive: true } });
  }

  private async getTotalBookings(start: Date, end: Date): Promise<number> {
    return this.prisma.booking.count({
      where: {
        createdAt: { gte: start, lte: end }
      }
    });
  }

  private async getRecentBookings() {
    return this.prisma.booking.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        hotel: { select: { name: true } },
        room: { select: { name: true, type: true } }
      }
    });
  }

  private async getRecentUsers() {
    return this.prisma.user.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: { 
        id: true, 
        email: true, 
        firstName: true, 
        lastName: true, 
        role: true, 
        createdAt: true 
      }
    });
  }

  private async getTopHotels() {
    return this.prisma.hotel.findMany({
      take: 5,
      where: { isActive: true },
      orderBy: { rating: 'desc' },
      select: { 
        id: true, 
        name: true, 
        rating: true, 
        city: true, 
        country: true 
      }
    });
  }

  async getSystemSettings() {
    try {
      // Try to get existing settings
      let settings = await this.prisma.siteSettings.findFirst();
      
      if (!settings) {
        // Create default settings if none exist
                 settings = await this.prisma.siteSettings.create({
           data: {
             companyName: 'Hotel Asian',
             companyDescription: 'Your premier destination for luxury accommodations and exceptional hospitality experiences.',
             email: 'info@hotelasian.com',
             phone: '+977-1-4XXXXXX',
             address: 'Thamel, Kathmandu',
             city: 'Kathmandu',
             country: 'Nepal',
             zipCode: '44600',
             facebook: 'https://facebook.com/hotelasian',
             instagram: 'https://instagram.com/hotelasian',
             workingHours: '24/7',
             timezone: 'Asia/Kathmandu',
             currency: 'NPR',
             logo: null // Initialize logo as null
           }
         });
      }
      
      console.log('AdminService: Retrieved settings:', settings); // Debug log
      return settings;
    } catch (error) {
      console.error('Error getting system settings:', error);
      throw new Error('Failed to retrieve system settings');
    }
  }

  async updateSystemSettings(updateData: any) {
    try {
      console.log('AdminService: Starting to update settings with data:', updateData); // Debug log
      
      let settings = await this.prisma.siteSettings.findFirst();
      console.log('AdminService: Existing settings found:', !!settings); // Debug log
      
      if (!settings) {
        console.log('AdminService: Creating new settings...'); // Debug log
        // Create new settings if none exist
        settings = await this.prisma.siteSettings.create({
          data: updateData
        });
        console.log('AdminService: New settings created:', settings.id); // Debug log
      } else {
        console.log('AdminService: Updating existing settings with ID:', settings.id); // Debug log
        // Update existing settings
        settings = await this.prisma.siteSettings.update({
          where: { id: settings.id },
          data: updateData
        });
        console.log('AdminService: Settings updated successfully'); // Debug log
      }
      
      return settings;
    } catch (error) {
      console.error('AdminService: Error updating system settings:', error);
      throw new Error('Failed to update system settings');
    }
  }

  async getUsers(page: number = 1, limit: number = 20, role?: string, search?: string) {
    const where: any = {};
    if (role) where.role = role;
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.user.count({ where })
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async createUser(userData: any) {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: userData.email },
    });

    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Create user
    return this.prisma.user.create({
      data: userData,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async updateUser(id: string, updateData: any) {
    return this.prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        updatedAt: true,
      },
    });
  }

  async deleteUser(id: string) {
    // Check if user has active bookings
    const activeBookings = await this.prisma.booking.count({
      where: { userId: id, status: { in: ['PENDING', 'CONFIRMED'] } }
    });

    if (activeBookings > 0) {
      throw new Error(`Cannot delete user with ${activeBookings} active bookings`);
    }

    await this.prisma.user.delete({ where: { id } });
    return { message: 'User deleted successfully' };
  }

  async updateUserStatus(id: string, status: string) {
    // Convert status to isActive boolean
    const isActive = status === 'ACTIVE';
    
    return this.prisma.user.update({
      where: { id },
      data: { isActive },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    });
  }

  async disconnect() {
    await this.prisma.$disconnect();
  }
}
