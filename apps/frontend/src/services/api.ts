import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';

// Types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: {
    message: string;
    code?: string;
  };
}

export interface BannerImage {
  id: string;
  image: string;
  order: number;
  createdAt: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  images: BannerImage[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RoomCategoryImage {
  id: string;
  url: string;
  order: number;
  createdAt: string;
}

export interface RoomCategory {
  id: string;
  title: string;
  description: string;
  shortDescription?: string;
  numberOfBeds: number;
  bedType: string[];
  squareFeet: number;
  maxOccupancy: number;
  basePrice: number;
  currency: string;
  roomFeatures: string[];
  images: RoomCategoryImage[];
  isActive: boolean;
  isPublished: boolean;
  featured: boolean;
  popular: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

// API Configuration
const API_CONFIG = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
};

// Error Handler
class ApiError extends Error {
  public status: number;
  public code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

// API Service Class
class ApiService {
  private api: AxiosInstance;
  private token: string | null;

  constructor() {
    this.api = axios.create(API_CONFIG);
    this.token = this.getStoredToken();
    this.setupInterceptors();
  }

  // Token Management
  private getStoredToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  }

  private setToken(token: string): void {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
    }
    this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  private removeToken(): void {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    delete this.api.defaults.headers.common['Authorization'];
  }

  // Axios Interceptors
  private setupInterceptors(): void {
    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          this.removeToken();
          // Redirect to login if needed
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
        return Promise.reject(this.handleError(error));
      }
    );
  }

  // Error Handler
  private handleError(error: AxiosError): ApiError {
    if (error.response) {
      const { status, data } = error.response;
      const message = (data as any)?.error?.message || (data as any)?.message || error.message;
      const code = (data as any)?.error?.code;
      return new ApiError(message, status, code);
    }
    return new ApiError(error.message || 'Network error', 0);
  }

  // Generic Request Method
  private async request<T>(config: any): Promise<T> {
    console.log('API Service: Making request:', config);
    try {
      const response = await this.api(config);
      console.log('API Service: Response received:', response);
      return response.data;
    } catch (error) {
      console.error('API Service: Request failed:', error);
      throw error;
    }
  }

  // Authentication Methods
  async login(credentials: LoginCredentials): Promise<ApiResponse<{ user: User; token: string }>> {
    const response = await this.request<ApiResponse<{ user: User; token: string }>>({
      method: 'POST',
      url: '/auth/login',
      data: credentials,
    });

    if (response.success && response.data.token) {
      this.setToken(response.data.token);
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
    }

    return response;
  }

  async register(userData: RegisterData): Promise<ApiResponse<{ user: User; token: string }>> {
    const response = await this.request<ApiResponse<{ user: User; token: string }>>({
      method: 'POST',
      url: '/auth/register',
      data: userData,
    });

    if (response.success && response.data.token) {
      this.setToken(response.data.token);
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
    }

    return response;
  }

  async logout(): Promise<void> {
    try {
      await this.request({
        method: 'POST',
        url: '/auth/logout',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.removeToken();
    }
  }

  // Banner Methods
  async getPublicBanners(): Promise<ApiResponse<Banner[]>> {
    console.log('API Service: Calling getPublicBanners');
    try {
      const result = await this.request<ApiResponse<Banner[]>>({
        method: 'GET',
        url: '/banners/public',
      });
      console.log('API Service: getPublicBanners result:', result);
      return result;
    } catch (error) {
      console.error('API Service: getPublicBanners error:', error);
      throw error;
    }
  }

  async getBanners(): Promise<ApiResponse<Banner[]>> {
    return this.request<ApiResponse<Banner[]>>({
      method: 'GET',
      url: '/banners',
    });
  }

  async getBanner(id: string): Promise<ApiResponse<Banner>> {
    return this.request<ApiResponse<Banner>>({
      method: 'GET',
      url: `/banners/${id}`,
    });
  }

  async createBanner(bannerData: Partial<Banner>): Promise<ApiResponse<Banner>> {
    return this.request<ApiResponse<Banner>>({
      method: 'POST',
      url: '/banners',
      data: bannerData,
    });
  }

  async updateBanner(id: string, bannerData: Partial<Banner>): Promise<ApiResponse<Banner>> {
    return this.request<ApiResponse<Banner>>({
      method: 'PUT',
      url: `/banners/${id}`,
      data: bannerData,
    });
  }

  async deleteBanner(id: string): Promise<ApiResponse<void>> {
    return this.request<ApiResponse<void>>({
      method: 'DELETE',
      url: `/banners/${id}`,
    });
  }

  // Room Categories Methods
  async getRoomCategories(): Promise<ApiResponse<RoomCategory[]>> {
    return this.request<ApiResponse<RoomCategory[]>>({
      method: 'GET',
      url: '/room-categories',
    });
  }

  async getRoomCategory(id: string): Promise<ApiResponse<RoomCategory>> {
    return this.request<ApiResponse<RoomCategory>>({
      method: 'GET',
      url: `/room-categories/${id}`,
    });
  }

  // Room Category Booking Methods
  async createRoomCategoryBooking(bookingData: any): Promise<ApiResponse<any>> {
    return this.request<ApiResponse<any>>({
      method: 'POST',
      url: '/room-category-bookings',
      data: bookingData,
    });
  }

  // Hotel Asian Booking Methods
  async getHotelAsianAvailableRooms(checkIn: string, checkOut: string, branchId: number = 1): Promise<ApiResponse<any>> {
    const hotelAsianApiUrl = process.env.NEXT_PUBLIC_HOTEL_ASIAN_API_URL || 'http://localhost:5002';
    const apiKey = process.env.NEXT_PUBLIC_HOTEL_ASIAN_API_KEY || 'demo-booking-key-123';
    
    try {
      const response = await axios.get(`${hotelAsianApiUrl}/api/public/rooms/available`, {
        params: {
          checkIn,
          checkOut,
          branchId,
          apiKey
        },
        timeout: 10000
      });
      
      return {
        success: true,
        data: response.data.availableRooms || [],
        message: 'Available rooms fetched successfully'
      };
    } catch (error: any) {
      console.error('Hotel Asian available rooms error:', error);
      return {
        success: false,
        data: [],
        message: error.response?.data?.message || 'Failed to fetch available rooms',
        error: {
          message: error.response?.data?.message || error.message,
          code: error.response?.status?.toString()
        }
      };
    }
  }

  async createHotelAsianBooking(bookingData: any): Promise<ApiResponse<any>> {
    const hotelAsianApiUrl = process.env.NEXT_PUBLIC_HOTEL_ASIAN_API_URL || 'http://localhost:5002';
    const apiKey = process.env.NEXT_PUBLIC_HOTEL_ASIAN_API_KEY || 'hotel-asian-api-key-2024';
    
    try {
      const response = await axios.post(`${hotelAsianApiUrl}/api/public/booking`, {
        ...bookingData,
        apiKey
      }, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000
      });
      
      return {
        success: true,
        data: response.data,
        message: 'Booking created successfully'
      };
    } catch (error: any) {
      console.error('Hotel Asian booking error:', error);
      return {
        success: false,
        data: null,
        message: error.response?.data?.message || 'Failed to create booking',
        error: {
          message: error.response?.data?.message || error.message,
          code: error.response?.status?.toString()
        }
      };
    }
  }

  async getRoomCategoryBooking(id: string): Promise<ApiResponse<any>> {
    return this.request<ApiResponse<any>>({
      method: 'GET',
      url: `/room-category-bookings/${id}`,
    });
  }

  // User Methods
  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.request<ApiResponse<User>>({
      method: 'GET',
      url: '/auth/me',
    });
  }

  async updateProfile(userData: Partial<User>): Promise<ApiResponse<User>> {
    return this.request<ApiResponse<User>>({
      method: 'PUT',
      url: '/auth/profile',
      data: userData,
    });
  }

  async changePassword(passwordData: { currentPassword: string; newPassword: string }): Promise<ApiResponse<void>> {
    return this.request<ApiResponse<void>>({
      method: 'PUT',
      url: '/auth/change-password',
      data: passwordData,
    });
  }

  // Utility Methods
  isAuthenticated(): boolean {
    return !!this.token;
  }

  getToken(): string | null {
    return this.token;
  }

  getUser(): User | null {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    }
    return null;
  }
}

// Export singleton instance
export const apiService = new ApiService();
