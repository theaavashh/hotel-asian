'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface RoomItem {
  id: string;
  roomCategoryId: string;
  roomTitle: string;
  roomPrice: number;
  adults: number;
  children: number;
  guests: number;
  selectedRoom: string;
  specialRequests: string;
}

interface MultiRoomBookingProps {
  onBookingItemsChange: (items: RoomItem[]) => void;
  onTotalAmountChange: (amount: number) => void;
  onTotalGuestsChange: (guests: number) => void;
}

export default function MultiRoomBooking({ 
  onBookingItemsChange, 
  onTotalAmountChange, 
  onTotalGuestsChange 
}: MultiRoomBookingProps) {
  const [bookingItems, setBookingItems] = useState<RoomItem[]>([]);
  const [availableRooms, setAvailableRooms] = useState<any[]>([]);

  // Fetch available room categories
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await fetch('/api/room-categories');
        if (response.ok) {
          const data = await response.json();
          setAvailableRooms(data.data || []);
        }
      } catch (error) {
        console.error('Error fetching room categories:', error);
      }
    };
    fetchRooms();
  }, []);

  const addRoomItem = () => {
    const newItem: RoomItem = {
      id: `item-${Date.now()}`,
      roomCategoryId: '',
      roomTitle: '',
      roomPrice: 0,
      adults: 1,
      children: 0,
      guests: 1,
      selectedRoom: '',
      specialRequests: ''
    };
    
    const updatedItems = [...bookingItems, newItem];
    setBookingItems(updatedItems);
    onBookingItemsChange(updatedItems);
    updateTotals(updatedItems);
  };

  const removeRoomItem = (itemId: string) => {
    const updatedItems = bookingItems.filter(item => item.id !== itemId);
    setBookingItems(updatedItems);
    onBookingItemsChange(updatedItems);
    updateTotals(updatedItems);
  };

  const updateRoomItem = (itemId: string, field: keyof RoomItem, value: any) => {
    const updatedItems = bookingItems.map(item => {
      if (item.id === itemId) {
        const updatedItem = { ...item, [field]: value };
        
        // Auto-calculate guests when adults or children change
        if (field === 'adults' || field === 'children') {
          updatedItem.guests = updatedItem.adults + updatedItem.children;
        }
        
        // Auto-set room price when room category changes
        if (field === 'roomCategoryId') {
          const selectedRoom = availableRooms.find(room => room.id === value);
          if (selectedRoom) {
            updatedItem.roomTitle = selectedRoom.title;
            updatedItem.roomPrice = selectedRoom.basePrice;
          }
        }
        
        return updatedItem;
      }
      return item;
    });
    
    setBookingItems(updatedItems);
    onBookingItemsChange(updatedItems);
    updateTotals(updatedItems);
  };

  const updateTotals = (items: RoomItem[]) => {
    const totalAmount = items.reduce((sum, item) => sum + item.roomPrice, 0);
    const totalGuests = items.reduce((sum, item) => sum + item.guests, 0);
    
    onTotalAmountChange(totalAmount);
    onTotalGuestsChange(totalGuests);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Selected Rooms</h3>
        <button
          onClick={addRoomItem}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Add Room
        </button>
      </div>

      <AnimatePresence>
        {bookingItems.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-md font-medium text-gray-900">Room {index + 1}</h4>
              {bookingItems.length > 1 && (
                <button
                  onClick={() => removeRoomItem(item.id)}
                  className="text-red-600 hover:text-red-800 transition-colors"
                >
                  Remove
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Room Category Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Room Type *
                </label>
                <select
                  value={item.roomCategoryId}
                  onChange={(e) => updateRoomItem(item.id, 'roomCategoryId', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select room type</option>
                  {availableRooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.title} - NPR {room.basePrice}
                    </option>
                  ))}
                </select>
              </div>

              {/* Room Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Room Number
                </label>
                <select
                  value={item.selectedRoom}
                  onChange={(e) => updateRoomItem(item.id, 'selectedRoom', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select room</option>
                  <option value="room-1">Room 1</option>
                  <option value="room-2">Room 2</option>
                  <option value="room-3">Room 3</option>
                </select>
              </div>

              {/* Adults */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Adults *
                </label>
                <select
                  value={item.adults}
                  onChange={(e) => updateRoomItem(item.id, 'adults', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {[1, 2, 3, 4, 5, 6].map(num => (
                    <option key={num} value={num}>{num} Adult{num > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>

              {/* Children */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Children
                </label>
                <select
                  value={item.children}
                  onChange={(e) => updateRoomItem(item.id, 'children', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {[0, 1, 2, 3, 4].map(num => (
                    <option key={num} value={num}>{num} Child{num !== 1 ? 'ren' : ''}</option>
                  ))}
                </select>
              </div>

              {/* Room Price Display */}
              <div className="md:col-span-2">
                <div className="bg-gray-50 p-3 rounded-md">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Room Price:</span>
                    <span className="text-lg font-semibold text-gray-900">
                      NPR {item.roomPrice.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-gray-600">Guests:</span>
                    <span className="text-sm font-medium text-gray-700">{item.guests}</span>
                  </div>
                </div>
              </div>

              {/* Special Requests */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Requests (Optional)
                </label>
                <textarea
                  value={item.specialRequests}
                  onChange={(e) => updateRoomItem(item.id, 'specialRequests', e.target.value)}
                  placeholder="Any special requirements for this room..."
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {bookingItems.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No rooms selected. Click "Add Room" to start your booking.</p>
        </div>
      )}

      {/* Booking Summary */}
      {bookingItems.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 border border-blue-200 rounded-lg p-4"
        >
          <h4 className="text-md font-semibold text-blue-900 mb-2">Booking Summary</h4>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-blue-700">Total Rooms:</span>
              <span className="font-medium text-blue-900">{bookingItems.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-700">Total Guests:</span>
              <span className="font-medium text-blue-900">
                {bookingItems.reduce((sum, item) => sum + item.guests, 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-700">Total Amount:</span>
              <span className="font-semibold text-blue-900">
                NPR {bookingItems.reduce((sum, item) => sum + item.roomPrice, 0).toLocaleString()}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
