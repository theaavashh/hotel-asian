'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { apiService } from '../../../services/api';
import { bookingSchema, type BookingFormData } from '../../../schemas/booking';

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

export default function RoomDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [room, setRoom] = useState<RoomCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // Multi-step form state
  const [currentStep, setCurrentStep] = useState(1);
  
  // React Hook Form setup
  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      checkIn: '',
      checkOut: '',
      guests: '1',
      fullName: '',
      address: '',
      contactNumber: '',
      email: '',
      idType: '',
      idNumber: ''
    },
    mode: 'onChange'
  });

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true);
        const response = await apiService.getRoomCategory(params.id as string);
        if (response.success) {
          setRoom(response.data);
        } else {
          setError('Failed to load room details');
        }
      } catch (err) {
        setError('Error loading room details');
        console.error('Error fetching room:', err);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchRoom();
    }
  }, [params.id]);

  const getImageUrl = (imagePath: string) => {
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    if (imagePath.startsWith('/')) {
      return imagePath;
    }
    return `/img-1.jpg`;
  };

  const handleReserve = async () => {
    if (currentStep === 1) {
      // Validate step 1 (dates and guests)
      const step1Fields = ['checkIn', 'checkOut', 'guests'] as const;
      const isValid = await form.trigger(step1Fields);
      
      if (!isValid) {
        toast.error('Please fill in all required fields');
        return;
      }
      
      setCurrentStep(2);
    } else if (currentStep === 2) {
      // Validate entire form and submit
      const isValid = await form.trigger();
      
      if (!isValid) {
        toast.error('Please fill in all required fields correctly');
        return;
      }
      
      const bookingData = form.getValues();
      
      // Submit booking to HotelAsian API
      const submitBooking = async () => {
        try {
          const [firstName, ...lastNameParts] = bookingData.fullName.split(' ');
          const lastName = lastNameParts.join(' ') || '';
          
          // Calculate total amount (you can enhance this calculation)
          const checkInDate = new Date(bookingData.checkIn);
          const checkOutDate = new Date(bookingData.checkOut);
          const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
          const totalAmount = (room?.basePrice || 0) * nights;
          
          const bookingPayload = {
            apiKey: 'hotel-asian-api-key-2024',
            guest: {
              firstName: firstName,
              lastName: lastName,
              email: bookingData.email,
              phone: bookingData.contactNumber,
              address: bookingData.address,
              idType: bookingData.idType,
              idNumber: bookingData.idNumber
            },
            reservation: {
              branchId: 1, // Default branch ID
              totalAmount: totalAmount.toString(),
              taxAmount: "0",
              paymentStatus: "pending",
              notes: `Booking from external website - Room: ${room?.title}`
            },
            rooms: [{
              checkInDate: bookingData.checkIn,
              checkOutDate: bookingData.checkOut,
              adults: parseInt(bookingData.guests),
              children: 0,
              ratePerNight: room?.basePrice || 0,
              totalAmount: totalAmount,
              specialRequests: null
            }],
            skipRoomValidation: true // This will create default room if needed
          };

          console.log('Submitting booking to HotelAsian:', bookingPayload);

          const response = await fetch('http://localhost:5002/api/public/booking', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookingPayload)
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error('HTTP Error:', response.status, errorText);
            throw new Error(`Server returned ${response.status}. Please try again.`);
          }

          const result = await response.json();

          if (result.success) {
            toast.success(`Booking submitted successfully! Confirmation Number: ${result.reservation.confirmationNumber}`);
            console.log('Booking successful:', result);
            
            // Reset form and go back to step 1
            setCurrentStep(1);
            form.reset();
          } else {
            throw new Error(result.message || 'Booking failed');
          }
        } catch (error) {
          console.error('Error submitting booking:', error);
          const errorMessage = error instanceof Error ? error.message : 'Failed to submit booking. Please try again.';
          throw new Error(errorMessage);
        }
      };

      // Show loading toast and handle submission
      toast.promise(submitBooking(), {
        loading: 'Submitting your booking...',
        success: 'Booking submitted successfully!',
        error: (err) => err.message || 'Failed to submit booking. Please try again.'
      });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto mb-4"></div>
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
            className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <button
                onClick={() => router.back()}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="flex items-center space-x-4 text-sm">
                <span className="text-gray-600">Anywhere</span>
                <span className="text-gray-600">Any week</span>
                <span className="text-gray-600">Add guests</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="p-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                </svg>
              </button>
              <button className="p-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{room.title}</h1>
        </div>

        {/* Image Gallery - Full Width */}
        <div className="mb-8">
          <div className="grid grid-cols-12 gap-2" style={{height: '20vh'}}>
            {/* Large Main Image - Takes 8/12 width and full height */}
            <div className="col-span-6 relative h-[60vh] bg-red-300">
              <img
                src={getImageUrl(room.images[selectedImageIndex]?.url || room.images[0]?.url || '')}
                alt={room.title}
                className="w-full h-full object-cover rounded-l-xl cursor-pointer"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/img-1.jpg';
                }}
              />
            </div>

            {/* Right Side - 2x2 Grid of Smaller Images */}
            <div className="col-span-6 grid grid-cols-2 grid-rows-2 gap-2 h-[60vh]">
              {room.images.slice(1, 5).map((image, index) => (
                <div key={image.id} className="relative h-full">
                  <img
                    src={getImageUrl(image.url)}
                    alt={`${room.title} ${index + 2}`}
                    className={`w-full h-full object-cover cursor-pointer transition-all ${
                      index === 0 ? 'rounded-tr-xl' : 
                      index === 1 ? 'rounded-tr-xl' :
                      index === 2 ? 'rounded-br-xl' : 
                      index === 3 ? 'rounded-br-xl' : ''
                    } ${
                      selectedImageIndex === index + 1 
                        ? 'ring-2 ring-red-500' 
                        : 'hover:opacity-80'
                    }`}
                    onClick={() => setSelectedImageIndex(index + 1)}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `/img-${(index % 5) + 1}.jpg`;
                    }}
                  />
                  {/* Show all photos button on last image */}
                  {index === 3 && room.images.length > 5 && (
                    <button className="absolute inset-0 bg-black bg-opacity-50 rounded-br-xl flex items-center justify-center cursor-pointer">
                      <div className="text-center text-white">
                        <svg className="w-6 h-6 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                        <span className="text-sm font-medium">Show all photos</span>
                      </div>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

                {/* Description and Booking Section - Same Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-84">
          {/* Left Column - Description (66% Width) */}
          <div className="lg:col-span-2">
            <div className="space-y-6">
              {/* Room Details */}
              <div className="space-y-4">
                <div>
                  <p className="text-gray-600">Room in South Korea</p>
                  <p className="text-gray-600">1 bed • Shared bathroom</p>
                </div>
                
                <div className="flex items-center">
                  <svg className="w-4 h-4 text-red-500 fill-current mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                  <span className="font-medium">4.88</span>
                  <span className="text-gray-500 ml-1">(126 reviews)</span>
                </div>
              </div>

              {/* Description */}
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">About this place</h3>
                <p className="text-gray-600 leading-relaxed">
                  {room.description || "Experience comfort and convenience in this beautifully designed room. Perfect for both business and leisure travelers, this space offers modern amenities and a peaceful environment for your stay."}
                </p>
              </div>

              {/* Amenities */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">What this place offers</h3>
                <div className="grid grid-cols-1 gap-4">
                  {room.roomFeatures.slice(0, 6).map((feature, index) => (
                    <div key={index} className="flex items-center">
                      <svg className="w-5 h-5 text-gray-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-gray-600">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Booking Form (33% Width) */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg">
              {/* Step Indicator */}
              <div className="flex items-center justify-center mb-6">
                <div className="flex items-center space-x-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep >= 1 ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-600'
                  }`}>
                    1
                  </div>
                  <div className={`w-8 h-1 ${currentStep >= 2 ? 'bg-red-500' : 'bg-gray-200'}`}></div>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep >= 2 ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-600'
                  }`}>
                    2
                  </div>
                </div>
              </div>

              <div className="text-center mb-6">
                <div className="bg-pink-100 text-pink-800 text-xs px-3 py-1 rounded-full mb-4 inline-block">
                  Prices include all fees
                </div>
                <p className="text-2xl font-bold text-gray-900 mb-2">
                  NPR {room.basePrice.toLocaleString()}
                </p>
                <p className="text-sm text-gray-600">per night</p>
              </div>

              {/* Step 1: Dates and Guests */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Dates & Guests</h3>
                  
                  {/* Check-in/Check-out Dates */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">CHECK-IN</label>
                      <input 
                        type="date" 
                        {...form.register('checkIn')}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm ${
                          form.formState.errors.checkIn ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {form.formState.errors.checkIn && (
                        <p className="text-red-500 text-xs mt-1">{form.formState.errors.checkIn.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">CHECKOUT</label>
                      <input 
                        type="date" 
                        {...form.register('checkOut')}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm ${
                          form.formState.errors.checkOut ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {form.formState.errors.checkOut && (
                        <p className="text-red-500 text-xs mt-1">{form.formState.errors.checkOut.message}</p>
                      )}
                    </div>
                  </div>

                  {/* Guests */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-2">GUESTS</label>
                    <select 
                      {...form.register('guests')}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm ${
                        form.formState.errors.guests ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="1">1 guest</option>
                      <option value="2">2 guests</option>
                      <option value="3">3 guests</option>
                      <option value="4">4 guests</option>
                      <option value="5">5 guests</option>
                      <option value="6">6 guests</option>
                    </select>
                    {form.formState.errors.guests && (
                      <p className="text-red-500 text-xs mt-1">{form.formState.errors.guests.message}</p>
                    )}
                  </div>

                  {/* Reserve Button */}
                  <button 
                    onClick={handleReserve}
                    className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                  >
                    Continue to Details
                  </button>

                  <p className="text-center text-sm text-gray-600">You won't be charged yet</p>
                </div>
              )}

              {/* Step 2: Personal Details */}
              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Personal Details</h3>
                    <button 
                      onClick={handleBack}
                      className="text-sm text-gray-600 hover:text-gray-900 underline"
                    >
                      Back
                    </button>
                  </div>
                  
                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-2">FULL NAME *</label>
                    <input 
                      type="text" 
                      {...form.register('fullName')}
                      placeholder="Enter your full name"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm ${
                        form.formState.errors.fullName ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {form.formState.errors.fullName && (
                      <p className="text-red-500 text-xs mt-1">{form.formState.errors.fullName.message}</p>
                    )}
                  </div>

                  {/* Address */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-2">ADDRESS *</label>
                    <textarea 
                      {...form.register('address')}
                      placeholder="Enter your address"
                      rows={3}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm ${
                        form.formState.errors.address ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {form.formState.errors.address && (
                      <p className="text-red-500 text-xs mt-1">{form.formState.errors.address.message}</p>
                    )}
                  </div>

                  {/* Contact Details */}
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">CONTACT NUMBER *</label>
                      <input 
                        type="tel" 
                        {...form.register('contactNumber')}
                        placeholder="Enter your phone number"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm ${
                          form.formState.errors.contactNumber ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {form.formState.errors.contactNumber && (
                        <p className="text-red-500 text-xs mt-1">{form.formState.errors.contactNumber.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">EMAIL *</label>
                      <input 
                        type="email" 
                        {...form.register('email')}
                        placeholder="Enter your email"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm ${
                          form.formState.errors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {form.formState.errors.email && (
                        <p className="text-red-500 text-xs mt-1">{form.formState.errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  {/* ID Details */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">ID TYPE *</label>
                      <select 
                        {...form.register('idType')}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm ${
                          form.formState.errors.idType ? 'border-red-500' : 'border-gray-300'
                        }`}
                      >
                        <option value="">Select ID Type</option>
                        <option value="passport">Passport</option>
                        <option value="driving_license">Driving License</option>
                        <option value="national_id">National ID</option>
                        <option value="other">Other</option>
                      </select>
                      {form.formState.errors.idType && (
                        <p className="text-red-500 text-xs mt-1">{form.formState.errors.idType.message}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">ID NUMBER *</label>
                      <input 
                        type="text" 
                        {...form.register('idNumber')}
                        placeholder="Enter ID number"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm ${
                          form.formState.errors.idNumber ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {form.formState.errors.idNumber && (
                        <p className="text-red-500 text-xs mt-1">{form.formState.errors.idNumber.message}</p>
                      )}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button 
                    onClick={handleReserve}
                    className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                  >
                    Complete Booking
                  </button>

                  <p className="text-center text-sm text-gray-600">You won't be charged yet</p>
                </div>
              )}
              
              {/* Report Link */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <button className="text-sm text-gray-600 hover:text-gray-900 underline">
                  Report this listing
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
