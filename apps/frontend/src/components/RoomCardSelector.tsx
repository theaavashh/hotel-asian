'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Users, Bed, Wifi, Car } from 'lucide-react';

interface RoomCategory {
  id: string;
  title: string;
  description: string;
  basePrice: number;
  currency: string;
  maxOccupancy: number;
  roomFeatures: string[];
  images: Array<{
    id: string;
    url: string;
    alt?: string;
  }>;
}

interface SelectedRoom {
  id: string;
  roomCategoryId: string;
  roomTitle: string;
  roomPrice: number;
  adults: number;
  children: number;
  guests: number;
  selectedRoom: string;
  specialRequests: string;
  imageUrl?: string;
}

interface RoomCardSelectorProps {
  onSelectedRoomsChange: (rooms: SelectedRoom[]) => void;
  onTotalAmountChange: (amount: number) => void;
  onTotalGuestsChange: (guests: number) => void;
}

export default function RoomCardSelector({ 
  onSelectedRoomsChange, 
  onTotalAmountChange, 
  onTotalGuestsChange 
}: RoomCardSelectorProps) {
  const [availableRooms, setAvailableRooms] = useState<RoomCategory[]>([]);
  const [selectedRooms, setSelectedRooms] = useState<SelectedRoom[]>([]);
  const [loading, setLoading] = useState(true);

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
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  const addRoomToBooking = (room: RoomCategory) => {
    const newRoom: SelectedRoom = {
      id: `selected-${Date.now()}-${room.id}`,
      roomCategoryId: room.id,
      roomTitle: room.title,
      roomPrice: room.basePrice,
      adults: 1,
      children: 0,
      guests: 1,
      selectedRoom: '',
      specialRequests: '',
      imageUrl: room.images[0]?.url
    };
    
    const updatedRooms = [...selectedRooms, newRoom];
    setSelectedRooms(updatedRooms);
    onSelectedRoomsChange(updatedRooms);
    updateTotals(updatedRooms);
  };

  const removeRoomFromBooking = (roomId: string) => {
    const updatedRooms = selectedRooms.filter(room => room.id !== roomId);
    setSelectedRooms(updatedRooms);
    onSelectedRoomsChange(updatedRooms);
    updateTotals(updatedRooms);
  };

  const updateRoomDetails = (roomId: string, field: keyof SelectedRoom, value: any) => {
    const updatedRooms = selectedRooms.map(room => {
      if (room.id === roomId) {
        const updatedRoom = { ...room, [field]: value };
        
        // Auto-calculate guests when adults or children change
        if (field === 'adults' || field === 'children') {
          updatedRoom.guests = updatedRoom.adults + updatedRoom.children;
        }
        
        return updatedRoom;
      }
      return room;
    });
    
    setSelectedRooms(updatedRooms);
    onSelectedRoomsChange(updatedRooms);
    updateTotals(updatedRooms);
  };

  const updateTotals = (rooms: SelectedRoom[]) => {
    const totalAmount = rooms.reduce((sum, room) => sum + room.roomPrice, 0);
    const totalGuests = rooms.reduce((sum, room) => sum + room.guests, 0);
    
    onTotalAmountChange(totalAmount);
    onTotalGuestsChange(totalGuests);
  };

  const formatPrice = (price: number, currency: string = 'NPR') => {
    return `${currency} ${price.toLocaleString()}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Available Rooms Grid */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Room Types</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {availableRooms.map((room) => (
            <motion.div
              key={room.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02 }}
              className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => addRoomToBooking(room)}
            >
              {/* Room Image */}
              <div className="h-48 bg-gray-100 relative">
                {room.images[0] ? (
                  <img
                    src={room.images[0].url}
                    alt={room.images[0].alt || room.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Bed className="w-12 h-12" />
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-blue-600 text-white p-1 rounded-full">
                  <Plus className="w-4 h-4" />
                </div>
              </div>

              {/* Room Details */}
              <div className="p-4">
                <h4 className="font-semibold text-gray-900 mb-2">{room.title}</h4>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{room.description}</p>
                
                {/* Room Features */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {room.roomFeatures.slice(0, 3).map((feature, index) => (
                    <span
                      key={index}
                      className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                    >
                      {feature}
                    </span>
                  ))}
                  {room.roomFeatures.length > 3 && (
                    <span className="text-xs text-gray-500">+{room.roomFeatures.length - 3} more</span>
                  )}
                </div>

                {/* Price and Occupancy */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="w-4 h-4 mr-1" />
                    <span>{room.maxOccupancy} guests</span>
                  </div>
                  <div className="text-lg font-bold text-blue-600">
                    {formatPrice(room.basePrice, room.currency)}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Selected Rooms */}
      {selectedRooms.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 border border-blue-200 rounded-lg p-4"
        >
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Selected Rooms ({selectedRooms.length})</h3>
          
          <div className="space-y-3">
            {selectedRooms.map((room, index) => (
              <motion.div
                key={room.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white border border-blue-200 rounded-lg p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    {room.imageUrl && (
                      <img
                        src={room.imageUrl}
                        alt={room.roomTitle}
                        className="w-16 h-16 object-cover rounded"
                      />
                    )}
                    <div>
                      <h4 className="font-medium text-gray-900">{room.roomTitle}</h4>
                      <p className="text-sm text-gray-600">Room {index + 1}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeRoomFromBooking(room.id)}
                    className="text-red-600 hover:text-red-800 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Room Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Room Number
                    </label>
                    <select
                      value={room.selectedRoom}
                      onChange={(e) => updateRoomDetails(room.id, 'selectedRoom', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    >
                      <option value="">Select room</option>
                      <option value="room-1">Room 101</option>
                      <option value="room-2">Room 102</option>
                      <option value="room-3">Room 103</option>
                    </select>
                  </div>

                  {/* Adults */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Adults
                    </label>
                    <select
                      value={room.adults}
                      onChange={(e) => updateRoomDetails(room.id, 'adults', parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    >
                      {[1, 2, 3, 4].map(num => (
                        <option key={num} value={num}>{num} Adult{num > 1 ? 's' : ''}</option>
                      ))}
                    </select>
                  </div>

                  {/* Children */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Children
                    </label>
                    <select
                      value={room.children}
                      onChange={(e) => updateRoomDetails(room.id, 'children', parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    >
                      {[0, 1, 2, 3].map(num => (
                        <option key={num} value={num}>{num} Child{num !== 1 ? 'ren' : ''}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Special Requests */}
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    value={room.specialRequests}
                    onChange={(e) => updateRoomDetails(room.id, 'specialRequests', e.target.value)}
                    placeholder="Any special requirements for this room..."
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>

                {/* Room Summary */}
                <div className="mt-3 flex justify-between items-center text-sm">
                  <div className="flex items-center space-x-4">
                    <span className="text-gray-600">Guests: <span className="font-medium">{room.guests}</span></span>
                    <span className="text-gray-600">Price: <span className="font-medium">{formatPrice(room.roomPrice)}</span></span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Booking Summary */}
          <div className="mt-4 pt-4 border-t border-blue-200">
            <div className="flex justify-between items-center">
              <div className="text-sm text-blue-700">
                <span>Total Rooms: <span className="font-medium">{selectedRooms.length}</span></span>
                <span className="ml-4">Total Guests: <span className="font-medium">{selectedRooms.reduce((sum, room) => sum + room.guests, 0)}</span></span>
              </div>
              <div className="text-lg font-bold text-blue-900">
                Total: {formatPrice(selectedRooms.reduce((sum, room) => sum + room.roomPrice, 0))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {selectedRooms.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Bed className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>Click on room cards above to add them to your booking</p>
        </div>
      )}
    </div>
  );
}
