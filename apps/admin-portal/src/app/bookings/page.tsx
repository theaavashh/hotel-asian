'use client';

import AdminLayout from '../../components/AdminLayout';
import { Calendar, Search, Filter, Eye, Edit } from 'lucide-react';

export default function BookingsPage() {
  return (
    <AdminLayout>
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Bookings Management</h1>
            <p className="text-gray-300">Manage all hotel bookings and reservations</p>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-300">Total: 156 bookings</span>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-6 shadow-lg mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search bookings..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
            <option>All Status</option>
            <option>Pending</option>
            <option>Confirmed</option>
            <option>Checked In</option>
            <option>Checked Out</option>
            <option>Cancelled</option>
          </select>
          <input
            type="date"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center space-x-2">
            <Filter className="w-4 h-4" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">Recent Bookings</h3>
          <span className="text-sm text-gray-500">Showing 10 of 156 bookings</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Guest</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Hotel</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Check In</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Check Out</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Amount</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100">
                <td className="py-3 px-4">
                  <div>
                    <p className="font-medium text-gray-800">John Doe</p>
                    <p className="text-sm text-gray-500">john@email.com</p>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm text-gray-600">Hotel Asian</td>
                <td className="py-3 px-4 text-sm text-gray-600">Dec 15, 2024</td>
                <td className="py-3 px-4 text-sm text-gray-600">Dec 18, 2024</td>
                <td className="py-3 px-4">
                  <span className="font-medium text-gray-800">$450</span>
                </td>
                <td className="py-3 px-4">
                  <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                    Confirmed
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-2">
                    <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-1 text-gray-600 hover:bg-gray-50 rounded">
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 px-4">
                  <div>
                    <p className="font-medium text-gray-800">Jane Smith</p>
                    <p className="text-sm text-gray-500">jane@email.com</p>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm text-gray-600">Mountain View</td>
                <td className="py-3 px-4 text-sm text-gray-600">Dec 20, 2024</td>
                <td className="py-3 px-4 text-sm text-gray-600">Dec 22, 2024</td>
                <td className="py-3 px-4">
                  <span className="font-medium text-gray-800">$320</span>
                </td>
                <td className="py-3 px-4">
                  <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                    Pending
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-2">
                    <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-1 text-gray-600 hover:bg-gray-50 rounded">
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 px-4">
                  <div>
                    <p className="font-medium text-gray-800">Mike Johnson</p>
                    <p className="text-sm text-gray-500">mike@email.com</p>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm text-gray-600">Jungle Resort</td>
                <td className="py-3 px-4 text-sm text-gray-600">Dec 25, 2024</td>
                <td className="py-3 px-4 text-sm text-gray-600">Dec 28, 2024</td>
                <td className="py-3 px-4">
                  <span className="font-medium text-gray-800">$580</span>
                </td>
                <td className="py-3 px-4">
                  <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                    Checked In
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-2">
                    <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-1 text-gray-600 hover:bg-gray-50 rounded">
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
