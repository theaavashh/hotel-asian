'use client';

import { useState } from 'react';

export const AirbnbListingBooking = () => {
  const [checkIn, setCheckIn] = useState('2026-02-14');
  const [checkOut, setCheckOut] = useState('2026-02-18');
  const [guests, setGuests] = useState(1);

  return (
    <div className="border border-gray-200 rounded-xl p-6 shadow-lg bg-white">
      {/* Rare Find Banner */}
      <div className="bg-pink-50 border border-pink-200 rounded-lg p-3 mb-4 flex items-center space-x-2">
        <div className="w-4 h-4 bg-pink-500 rounded-sm transform rotate-45"></div>
        <span className="text-pink-700 text-sm font-medium">Rare find! This place is usually booked.</span>
      </div>

      {/* Price */}
      <div className="mb-4">
        <div className="text-sm text-gray-600 mb-1">$308 for 4 nights</div>
        <div className="text-2xl font-semibold underline">$308</div>
      </div>

      {/* Date Inputs */}
      <div className="space-y-4 mb-6">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">CHECK-IN</label>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">CHECKOUT</label>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">GUESTS</label>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
              <option key={num} value={num}>
                {num} {num === 1 ? 'guest' : 'guests'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Book Button */}
      <button className="w-full bg-pink-500 text-white font-medium py-3 px-4 rounded-lg hover:bg-pink-600 transition-colors duration-200 mb-4">
        Reserve
      </button>

      {/* Total */}
      <div className="text-center text-sm text-gray-600 mb-4">
        You won't be charged yet
      </div>

      {/* Report Listing */}
      <div className="text-center">
        <button className="text-sm text-gray-600 underline hover:no-underline flex items-center justify-center space-x-1 mx-auto">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
          </svg>
          <span>Report this listing</span>
        </button>
      </div>
    </div>
  );
};
