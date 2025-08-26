'use client';

import { useEffect, useState } from 'react';
import { 
  TrendingUp, 
  Users, 
  Building2, 
  Calendar,
  BarChart3,
  Activity,
  ArrowRight,
  Search,
  Plus,
  Eye
} from 'lucide-react';

interface DashboardStats {
  totalUsers: number;
  totalHotels: number;
  totalBookings: number;
}

interface RecentBooking {
  id: string;
  hotelName: string;
  guestName: string;
  checkIn: string;
  checkOut: string;
  status: string;
  amount: number;
}

interface RecentUser {
  id: string;
  name: string;
  email: string;
  joinDate: string;
  status: string;
}

interface TopHotel {
  id: string;
  name: string;
  location: string;
  rating: number;
  totalBookings: number;
}

export interface AdminDashboardProps {
  className?: string;
  apiEndpoint?: string;
  onRefresh?: () => void;
  showWelcomeHeader?: boolean;
  welcomeMessage?: string;
  welcomeSubtitle?: string;
}

// Simple Card component for internal use
const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
    {children}
  </div>
);

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  className = '',
  apiEndpoint = 'http://localhost:5000/api/admin/dashboard',
  onRefresh,
  showWelcomeHeader = true,
  welcomeMessage = "Good Morning, Admin! 👋",
  welcomeSubtitle = "Welcome to Hotel Management Dashboard"
}) => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalHotels: 0,
    totalBookings: 0,
  });
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [topHotels, setTopHotels] = useState<TopHotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, [apiEndpoint]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(apiEndpoint, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.details || `HTTP ${response.status}: Failed to fetch dashboard data`);
      }

      const data = await response.json();
      console.log('Dashboard data received:', data);
      
      if (data.statistics) {
        setStats(data.statistics);
      } else {
        setStats({
          totalUsers: data.totalUsers || 0,
          totalHotels: data.totalHotels || 0,
          totalBookings: data.totalBookings || 0,
        });
      }

      if (data.recentBookings) {
        setRecentBookings(data.recentBookings);
      }
      if (data.recentUsers) {
        setRecentUsers(data.recentUsers);
      }
      if (data.topHotels) {
        setTopHotels(data.topHotels);
      }

      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Dashboard</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-8 ${className}`}>
      {!stats.totalUsers && !stats.totalHotels && !stats.totalBookings && (
        <div className="text-center py-8">
          <p className="text-gray-500">No data available. Please check your backend connection.</p>
        </div>
      )}
      
      {/* Welcome Header */}
      {showWelcomeHeader && (
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">{welcomeMessage}</h1>
          <p className="text-purple-100 text-lg">{welcomeSubtitle}</p>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-gray-900">{(stats.totalUsers || 0).toLocaleString()}</p>
              <div className="flex items-center mt-2 text-green-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span className="text-sm">+12% from last month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Hotels</p>
              <p className="text-3xl font-bold text-gray-900">{(stats.totalHotels || 0).toLocaleString()}</p>
              <div className="flex items-center mt-2 text-green-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span className="text-sm">+8% from last month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Building2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Bookings</p>
              <p className="text-3xl font-bold text-gray-900">{(stats.totalBookings || 0).toLocaleString()}</p>
              <div className="flex items-center mt-2 text-green-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span className="text-sm">+15% from last month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Activity Overview */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Activity Graph</h3>
            <span className="text-sm text-gray-500">BETWEEN AUG 3-21</span>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">This Week</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 h-3 bg-blue-200 rounded-full overflow-hidden">
                  <div className="w-3/4 h-full bg-blue-500 rounded-full"></div>
                </div>
                <span className="text-sm font-medium text-gray-900">75%</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Last Week</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 h-3 bg-green-200 rounded-full overflow-hidden">
                  <div className="w-1/2 h-full bg-green-500 rounded-full"></div>
                </div>
                <span className="text-sm font-medium text-gray-900">50%</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Two Weeks Ago</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 h-3 bg-purple-200 rounded-full overflow-hidden">
                  <div className="w-5/6 h-full bg-purple-500 rounded-full"></div>
                </div>
                <span className="text-sm font-medium text-gray-900">83%</span>
              </div>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-gray-200">
            <a href="#" className="text-purple-600 hover:text-purple-700 text-sm font-medium flex items-center">
              SEE MORE <ArrowRight className="w-4 h-4 ml-1" />
            </a>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Plus className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">Add New Hotel</span>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400" />
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-green-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">View Bookings</span>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400" />
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">Manage Users</span>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">12 January 2024 - 12 February 2024</span>
            </div>
            <div className="flex items-center space-x-2">
              <Search className="w-4 h-4 text-gray-400" />
              <Plus className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">HOTEL/GUEST</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">DATE</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">BOOKING ID</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">AMOUNT</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">STATUS</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {(recentBookings || []).slice(0, 5).map((booking) => (
                <tr key={booking.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{booking.hotelName || 'N/A'}</p>
                      <p className="text-xs text-gray-500">{booking.guestName || 'N/A'}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {booking.checkIn ? new Date(booking.checkIn).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">#{booking.id ? booking.id.slice(0, 8) : 'N/A'}</td>
                  <td className="py-3 px-4 text-sm font-medium text-gray-900">
                    ${(booking.amount || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      (booking.status || '') === 'CONFIRMED' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {(booking.status || '') === 'CONFIRMED' ? 'Success' : 'Pending'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button className="text-purple-600 hover:text-purple-700">
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Top Hotels */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Performing Hotels</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(topHotels || []).slice(0, 6).map((hotel) => (
            <div key={hotel.id || 'unknown'} className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{hotel.name || 'N/A'}</h4>
                <div className="flex items-center space-x-1">
                  <span className="text-yellow-400">★</span>
                  <span className="text-sm text-gray-600">{hotel.rating || 0}</span>
                </div>
              </div>
              <p className="text-sm text-gray-500 mb-2">{hotel.location || 'N/A'}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{hotel.totalBookings || 0} bookings</span>
                <button className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
