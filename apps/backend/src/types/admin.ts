export interface DashboardQueryParams {
  period?: 'today' | 'week' | 'month' | 'year';
  startDate?: string;
  endDate?: string;
}

export interface DashboardData {
  period: string;
  dateRange: {
    start: Date;
    end: Date;
  };
  statistics: {
    totalUsers: number;
    totalHotels: number;
    totalBookings: number;
  };
  recentBookings: RecentBooking[];
  recentUsers: RecentUser[];
  topHotels: TopHotel[];
}

export interface RecentBooking {
  id: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  hotel: {
    name: string;
  };
  room: {
    name: string;
    type: string;
  };
  checkIn: Date;
  checkOut: Date;
  status: string;
  totalAmount: number;
  createdAt: Date;
}

export interface RecentUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  createdAt: Date;
}

export interface TopHotel {
  id: string;
  name: string;
  rating: number;
  city: string;
  country: string;
}

export interface SystemSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  contactPhone: string;
  maintenanceMode: boolean;
  maxBookingsPerUser: number;
  cancellationPolicy: string;
  termsOfService: string;
  privacyPolicy: string;
  version: string;
  lastUpdated: string;
}

export interface UserListResponse {
  users: UserSummary[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface UserSummary {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: string;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  role?: string;
  isActive?: boolean;
}
