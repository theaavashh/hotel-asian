'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiService } from '../../../services/api';
import { Users, Bed, Ruler, Calendar, Wifi, Bath, Utensils, Square, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface RoomCategoryImage {
  id: string;
  url: string;
  order: number;
  createdAt: string;
}

interface RoomCategory {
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

type BookingStep = 'details' | 'customer-form' | 'payment-method' | 'down-payment' | 'confirmation';

export default function RoomDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [room, setRoom] = useState<RoomCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  
  // Booking state
  const [bookingStep, setBookingStep] = useState<BookingStep>('details');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'FONEPAY' | ''>('');
  const [downPaymentPercentage, setDownPaymentPercentage] = useState<20 | 40 | 60 | 100>(20);
  const [specialRequests, setSpecialRequests] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);

  // Helper function to get full image URL
  const getImageUrl = (imagePath: string): string => {
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    // Convert relative path to full URL
    const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
    return `${baseUrl}${imagePath}`;
  };

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true);
        const response = await apiService.getRoomCategory(params.id as string);
        if (response.success) {
          setRoom(response.data);
        } else {
          setError(response.message || 'Failed to fetch room details');
        }
      } catch (err) {
        setError('Failed to fetch room details');
        console.error('Error fetching room:', err);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchRoom();
    }
  }, [params.id]);

  const formatPrice = (price: number, currency: string) => {
    if (currency === 'NPR') {
      return `NPR ${price.toLocaleString()}`;
    }
    return `${currency} ${price.toLocaleString()}`;
  };

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
    setShowImageModal(true);
  };

  const calculateTotalAmount = () => {
    if (!room || !checkIn || !checkOut) return 0;
    
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    
    return room.basePrice * nights;
  };

  const calculateDownPayment = () => {
    const total = calculateTotalAmount();
    return (total * downPaymentPercentage) / 100;
  };

  const calculateRemainingAmount = () => {
    const total = calculateTotalAmount();
    const downPayment = calculateDownPayment();
    return total - downPayment;
  };

  const handleReserveClick = () => {
    if (!checkIn || !checkOut || guests < 1) {
      alert('Please select check-in/check-out dates and number of guests');
      return;
    }
    setBookingStep('customer-form');
  };

  const handleCustomerFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !customerAddress) {
      alert('Please fill in all required fields');
      return;
    }
    setBookingStep('payment-method');
  };

  const handlePaymentMethodSelect = () => {
    if (!paymentMethod) {
      alert('Please select a payment method');
      return;
    }
    setBookingStep('down-payment');
  };

  const handleDownPaymentSelect = () => {
    setBookingStep('confirmation');
  };

  const handleConfirmBooking = async () => {
    try {
      setBookingLoading(true);
      
      const totalAmount = calculateTotalAmount();
      const downPayment = calculateDownPayment();
      
      const bookingData = {
        roomCategoryId: room!.id,
        customerName,
        customerEmail,
        customerAddress,
        checkIn,
        checkOut,
        guests,
        totalAmount,
        paymentMethod,
        downPayment,
        specialRequests
      };

      const response = await apiService.createRoomCategoryBooking(bookingData);
      
      if (response.success) {
        setBookingId(response.data.id);
        setBookingSuccess(true);
      } else {
        alert('Failed to create booking: ' + response.message);
      }
    } catch (err) {
      console.error('Error creating booking:', err);
      alert('Failed to create booking. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const resetBooking = () => {
    setBookingStep('details');
    setCheckIn('');
    setCheckOut('');
    setGuests(1);
    setCustomerName('');
    setCustomerEmail('');
    setCustomerAddress('');
    setPaymentMethod('');
    setDownPaymentPercentage(20);
    setSpecialRequests('');
    setBookingSuccess(false);
    setBookingId(null);
  };



  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading room details...</p>
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Room not found'}</p>
          <button
            onClick={() => router.back()}
            className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2 rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const totalAmount = calculateTotalAmount();
  const downPayment = calculateDownPayment();
  const remainingAmount = calculateRemainingAmount();

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className={`p-2 rounded-full transition-colors ${
                  isFavorite ? 'text-red-500' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <svg className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
              <button className="p-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2">
            {/* Image Gallery - Main Large Image with Thumbnails */}
            <div className="mb-8">
              <div className="grid grid-cols-4 gap-3 h-[500px]">
                {/* Main Large Image */}
                <div className="col-span-3 row-span-2">
                  <img
                    src={room.images[0]?.url ? getImageUrl(room.images[0].url) : '/img-1.jpg'}
                    alt={room.title}
                    className="w-full h-full object-cover rounded-xl cursor-pointer"
                    onClick={() => handleImageClick(0)}
                  />
                </div>
                
                {/* Right Side Thumbnails */}
                <div className="col-span-1 space-y-3">
                  {room.images.slice(1, 4).map((image, index) => (
                    <div key={image.id} className="relative h-[calc(50%-6px)]">
                      <img
                        src={getImageUrl(image.url)}
                        alt={`${room.title} ${index + 2}`}
                        className="w-full h-full object-cover rounded-lg cursor-pointer"
                        onClick={() => handleImageClick(index + 1)}
                      />
                    </div>
                  ))}
                  
                  {/* Show more photos indicator */}
                  {room.images.length > 4 && (
                    <div className="relative h-[calc(50%-6px)] bg-gray-200 rounded-lg flex items-center justify-center cursor-pointer">
                      <div className="text-center">
                        <span className="text-lg font-semibold text-gray-600">+{room.images.length - 4}</span>
                        <p className="text-sm text-gray-500">Photos</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Hotel Information Section */}
            <div className="mb-8">
              {/* Hotel Name and Address */}
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{room.title}</h1>
                <div className="flex items-center space-x-2 text-gray-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Mountain View Resort, Beautiful Valley, Nepal</span>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="border-b border-gray-200 mb-8">
              <nav className="flex space-x-8">
                {['Description', 'Features', 'Price & Task history'].map((tab) => (
                  <button
                    key={tab}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      tab === 'Description' 
                        ? 'border-amber-600 text-amber-600' 
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="space-y-8">
              {/* Description Tab Content */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">About this place</h2>
                <p className="text-gray-700 leading-relaxed text-lg leading-relaxed">
                  {room.description}
                </p>
                
                <div className="mt-6 p-6 bg-gray-50 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Room Details</h3>
                  <div className="grid grid-cols-4 gap-6">
                    <div className="text-center">
                      <Users className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Guests</p>
                      <p className="font-semibold">{room.maxOccupancy}</p>
                    </div>
                    <div className="text-center">
                      <Bed className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Beds</p>
                      <p className="font-semibold">{room.numberOfBeds}</p>
                    </div>
                    <div className="text-center">
                      <Ruler className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Size</p>
                      <p className="font-semibold">{room.squareFeet} sq ft</p>
                    </div>
                    <div className="text-center">
                      <Calendar className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Min Stay</p>
                      <p className="font-semibold">2 nights</p>
                    </div>
                  </div>
                </div>

                {/* Bed Configuration */}
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Sleeping arrangements</h3>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <Bed className="w-6 h-6 text-gray-600" />
                      <div>
                        <p className="font-medium">{room.bedType.join(', ') || 'Comfortable beds'}</p>
                        <p className="text-sm text-gray-600">Comfortable bedding for a restful sleep</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hotels Features Section */}
              <div className="border-t border-gray-200 pt-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Hotels features</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {/* WiFi */}
                  <div className="flex items-center space-x-3">
                    <Wifi className="w-6 h-6 text-blue-600" />
                    <span className="text-gray-700 font-medium">Wi-Fi</span>
                  </div>

                  {/* Kings Bed */}
                  <div className="flex items-center space-x-3">
                    <Bed className="w-6 h-6 text-purple-600" />
                    <span className="text-gray-700 font-medium">Kings Bed</span>
                  </div>

                  {/* Bathup */}
                  <div className="flex items-center space-x-3">
                    <Bath className="w-6 h-6 text-green-600" />
                    <span className="text-gray-700 font-medium">Bathup</span>
                  </div>

                  {/* Breakfast */}
                  <div className="flex items-center space-x-3">
                    <Utensils className="w-6 h-6 text-orange-600" />
                    <span className="text-gray-700 font-medium">Breakfast</span>
                  </div>

                  {/* Room Size */}
                  <div className="flex items-center space-x-3">
                    <Square className="w-6 h-6 text-indigo-600" />
                    <span className="text-gray-700 font-medium">{room.squareFeet} sq ft</span>
                  </div>

                  {/* Additional Features */}
                  {room.roomFeatures.slice(0, 7).map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <Check className="w-6 h-6 text-gray-600" />
                      <span className="text-gray-700 font-medium">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

            
            </div>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-44">
              <AnimatePresence mode="wait">
                {bookingStep === 'details' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="border border-gray-200 rounded-xl p-6 shadow-lg"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-3xl font-bold text-gray-900">
                        {formatPrice(room.basePrice, room.currency)}
                      </p>
                      <p className="text-lg text-gray-600">per night</p>
                    </div>
                    <div className="flex items-center">
                      <svg className="w-5 h-5 text-yellow-400 fill-current mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                      <span className="text-lg font-medium">4.8</span>
                      <span className="text-gray-500 text-lg ml-2">(128 reviews)</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3">
                      <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="border border-gray-300 rounded-lg p-4"
                      >
                        <label className="block text-lg font-semibold text-gray-700 mb-2">Check-in</label>
                        <input 
                          type="date" 
                          value={checkIn}
                          onChange={(e) => setCheckIn(e.target.value)}
                          className="w-full text-lg border-none outline-none" 
                        />
                      </motion.div>
                      <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="border border-gray-300 rounded-lg p-4"
                      >
                        <label className="block text-lg font-semibold text-gray-700 mb-2">Check-out</label>
                        <input 
                          type="date" 
                          value={checkOut}
                          onChange={(e) => setCheckOut(e.target.value)}
                          className="w-full text-lg border-none outline-none" 
                        />
                      </motion.div>
                    </div>

                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                      className="border border-gray-300 rounded-lg p-4"
                    >
                      <label className="block text-lg font-semibold text-gray-700 mb-2">Guests</label>
                      <select 
                        value={guests}
                        onChange={(e) => setGuests(parseInt(e.target.value))}
                        className="w-full text-lg border-none outline-none"
                      >
                        {Array.from({ length: room.maxOccupancy }, (_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {i + 1} guest{i + 1 > 1 ? 's' : ''}
                          </option>
                        ))}
                      </select>
                    </motion.div>

                    {totalAmount > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="border-t border-gray-200 pt-4"
                      >
                        <div className="flex items-center justify-between text-lg">
                          <span className="text-gray-600">Total ({Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24))} nights)</span>
                          <span className="font-bold text-xl">
                            {formatPrice(totalAmount, room.currency)}
                          </span>
                        </div>
                      </motion.div>
                    )}

                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleReserveClick}
                      disabled={!checkIn || !checkOut || guests < 1}
                      className="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-gray-400 text-white font-bold py-4 px-6 rounded-lg transition-colors text-lg"
                    >
                      Reserve
                    </motion.button>

                    <p className="text-center text-base text-gray-600">
                      You won't be charged yet
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Customer Form Step */}
              {bookingStep === 'customer-form' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="border border-gray-200 rounded-xl p-6 shadow-lg"
                >
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Customer Information</h3>
                  <form onSubmit={handleCustomerFormSubmit} className="space-y-5">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      <label className="block text-lg font-semibold text-gray-700 mb-2">Full Name *</label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-lg"
                        required
                      />
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <label className="block text-lg font-semibold text-gray-700 mb-2">Email *</label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-lg"
                        required
                      />
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <label className="block text-lg font-semibold text-gray-700 mb-2">Address *</label>
                      <textarea
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-lg"
                        required
                      />
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <label className="block text-lg font-semibold text-gray-700 mb-2">Special Requests</label>
                      <textarea
                        value={specialRequests}
                        onChange={(e) => setSpecialRequests(e.target.value)}
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-lg"
                        placeholder="Any special requests or requirements..."
                      />
                    </motion.div>
                    <div className="flex space-x-4 pt-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={() => setBookingStep('details')}
                        className="flex-1 px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium text-lg"
                      >
                        Back
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        className="flex-1 px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium text-lg"
                      >
                        Continue
                      </motion.button>
                    </div>
                  </form>
                </motion.div>
              )}

              {/* Payment Method Step */}
              {bookingStep === 'payment-method' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="border border-gray-200 rounded-xl p-6 shadow-lg"
                >
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Select Payment Method</h3>
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <motion.label 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="flex items-center space-x-4 cursor-pointer p-4 border border-gray-200 rounded-lg hover:border-amber-300 hover:bg-amber-50 transition-all duration-200"
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="COD"
                          checked={paymentMethod === 'COD'}
                          onChange={(e) => setPaymentMethod(e.target.value as 'COD' | 'FONEPAY')}
                          className="w-5 h-5 text-amber-600 focus:ring-amber-500"
                        />
                        <span className="text-lg font-medium text-gray-700">Cash on Delivery (COD)</span>
                      </motion.label>
                      <motion.label 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex items-center space-x-4 cursor-pointer p-4 border border-gray-200 rounded-lg hover:border-amber-300 hover:bg-amber-50 transition-all duration-200"
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="FONEPAY"
                          checked={paymentMethod === 'FONEPAY'}
                          onChange={(e) => setPaymentMethod(e.target.value as 'COD' | 'FONEPAY')}
                          className="w-5 h-5 text-amber-600 focus:ring-amber-500"
                        />
                        <span className="text-lg font-medium text-gray-700">Pay with FonePay</span>
                      </motion.label>
                    </div>
                    <div className="flex space-x-4">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setBookingStep('customer-form')}
                        className="flex-1 px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium text-lg"
                      >
                        Back
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handlePaymentMethodSelect}
                        disabled={!paymentMethod}
                        className="flex-1 px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:bg-gray-400 transition-colors font-medium text-lg"
                      >
                        Continue
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Down Payment Step */}
              {bookingStep === 'down-payment' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="border border-gray-200 rounded-xl p-6 shadow-lg"
                >
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Select Down Payment</h3>
                  
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {[20, 40, 60, 100].map((percentage) => (
                      <motion.button
                        key={percentage}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setDownPaymentPercentage(percentage as 20 | 40 | 60 | 100)}
                        className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                          downPaymentPercentage === percentage
                            ? 'border-amber-500 bg-amber-50 text-amber-700 shadow-lg'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-amber-300 hover:bg-amber-50'
                        }`}
                      >
                        <div className="text-center">
                          <div className="text-xl font-bold mb-1">{percentage}%</div>
                          <div className="text-base text-gray-600">{formatPrice((totalAmount * percentage) / 100, room.currency)}</div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                  
                  <div className="border-t border-gray-200 pt-4 mb-6">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-gray-700">Total Amount:</span>
                        <span className="text-xl font-bold text-gray-900">{formatPrice(totalAmount, room.currency)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-gray-700">Down Payment:</span>
                        <span className="text-xl font-bold text-amber-600">{formatPrice(downPayment, room.currency)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-gray-700">Remaining:</span>
                        <span className="text-xl font-bold text-gray-900">{formatPrice(remainingAmount, room.currency)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex space-x-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setBookingStep('payment-method')}
                      className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                    >
                      Back
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleDownPaymentSelect}
                      className="flex-1 px-4 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium"
                    >
                      Continue
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {/* Confirmation Step */}
              {bookingStep === 'confirmation' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="border border-gray-200 rounded-xl p-6 shadow-lg"
                >
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Booking Summary</h3>
                  <div className="space-y-5">
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                      className="bg-gray-50 p-5 rounded-lg"
                    >
                      <h4 className="text-lg font-semibold text-gray-900 mb-3">Room Details</h4>
                      <p className="text-lg text-gray-600 mb-2">{room.title}</p>
                      <p className="text-lg text-gray-600 mb-2">{checkIn} to {checkOut}</p>
                      <p className="text-lg text-gray-600">{guests} guest{guests > 1 ? 's' : ''}</p>
                    </motion.div>
                    
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                      className="bg-gray-50 p-5 rounded-lg"
                    >
                      <h4 className="text-lg font-semibold text-gray-900 mb-3">Customer Information</h4>
                      <p className="text-lg text-gray-600 mb-2">{customerName}</p>
                      <p className="text-lg text-gray-600 mb-2">{customerEmail}</p>
                      <p className="text-lg text-gray-600">{customerAddress}</p>
                    </motion.div>

                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                      className="bg-gray-50 p-5 rounded-lg"
                    >
                      <h4 className="text-lg font-semibold text-gray-900 mb-3">Payment Details</h4>
                      <p className="text-sm text-gray-600 mb-2">Method: {paymentMethod}</p>
                      <p className="text-lg text-gray-600 mb-2">Down Payment: {downPaymentPercentage}%</p>
                      <p className="text-lg text-gray-600 mb-2">Total: {formatPrice(totalAmount, room.currency)}</p>
                      <p className="text-lg text-gray-600 mb-2">Down Payment: {formatPrice(downPayment, room.currency)}</p>
                      <p className="text-lg text-gray-600">Remaining: {formatPrice(remainingAmount, room.currency)}</p>
                    </motion.div>

                    <div className="flex space-x-4 pt-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setBookingStep('down-payment')}
                        className="flex-1 px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium text-lg"
                      >
                        Back
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleConfirmBooking}
                        disabled={bookingLoading}
                        className="flex-1 px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:bg-gray-400 transition-colors font-medium text-lg"
                      >
                        {bookingLoading ? 'Processing...' : 'Confirm Booking'}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Success Step */}
              {bookingSuccess && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5 }}
                  className="border border-green-200 rounded-xl p-6 shadow-lg bg-green-50"
                >
                  <div className="text-center">
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                      className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
                    >
                      <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </motion.div>
                    <motion.h3 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="text-2xl font-bold text-green-900 mb-3"
                    >
                      Booking Confirmed!
                    </motion.h3>
                    <motion.p 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="text-lg text-green-700 mb-6"
                    >
                      Your booking has been successfully created. Booking ID: {bookingId}
                    </motion.p>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={resetBooking}
                      className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-lg"
                    >
                      Book Another Room
                    </motion.button>
                  </div>
                </motion.div>
              )}
                </AnimatePresence>
              </div>
            </div>
        </div>
      </div>

      {/* Image Modal */}
      {showImageModal && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={() => setShowImageModal(false)}
        >
          <div className="relative max-w-4xl w-full">
            <button
              onClick={() => setShowImageModal(false)}
              className="absolute top-4 right-4 z-10 text-white hover:text-gray-300 transition-colors"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <img
              src={room.images[selectedImageIndex]?.url ? getImageUrl(room.images[selectedImageIndex].url) : '/img-1.jpg'}
              alt={`${room.title} ${selectedImageIndex + 1}`}
              className="w-full h-auto max-h-[80vh] object-contain"
            />
            
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
              {room.images.map((_, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedImageIndex(index);
                  }}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === selectedImageIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
