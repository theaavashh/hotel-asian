'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Loader2, Square, Users, Bed } from 'lucide-react';
import { motion } from 'framer-motion';

// Types that should be provided by the consuming app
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

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: {
    message: string;
    code?: string;
  };
}

export interface RoomSelectionProps {
  className?: string;
  roomCategories?: RoomCategory[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onRoomSelect?: (category: RoomCategory) => void;
}

export const RoomSelection: React.FC<RoomSelectionProps> = ({ 
  className,
  roomCategories = [],
  loading = false,
  error = null,
  onRetry,
  onRoomSelect
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = () => {
    setCurrentIndex((prev) => 
      prev === roomCategories.length - 1 ? 0 : prev + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => 
      prev === 0 ? roomCategories.length - 1 : prev - 1
    );
  };

  const formatPrice = (price: number, currency: string) => {
    if (currency === 'NPR') {
      return `NPR ${price.toLocaleString()}`;
    }
    return `${currency} ${price.toLocaleString()}`;
  };

  // Helper function to get full image URL
  const getImageUrl = (imagePath: string): string => {
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    // Convert relative path to full URL
    const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
    return `${baseUrl}${imagePath}`;
  };

  return (
    <div className={`py-20 bg-gray-100 ${className}`}>
      <div className="max-w-7xl mx-auto px-4">
        {/* Header Section */}
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl lg:text-6xl font-bold text-gray-900 mb-4 junicode"
          >
            Select Your Room
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-2xl lg:text-3xl text-gray-600 max-w-4xl mx-auto junicode"
          >
            Escape to the beautiful mountains and valleys where dreams come true.
          </motion.p>
        </div>

        {/* Room Cards Section */}
        <div className="relative">
          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="flex items-center space-x-3">
                <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
                <span className="text-lg text-gray-600">Loading room categories...</span>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <p className="text-lg text-red-600 mb-4">{error}</p>
                <button
                  onClick={onRetry}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {/* No Rooms Available */}
          {!loading && !error && roomCategories.length === 0 && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <p className="text-lg text-gray-600 mb-4">No room categories available at the moment.</p>
                <button
                  onClick={onRetry}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Refresh
                </button>
              </div>
            </div>
          )}

          {/* Room Categories Display */}
          {!loading && !error && roomCategories.length > 0 && (
            <>
              {/* Navigation Arrows */}
              {roomCategories.length > 3 && (
                <>
                  <button 
                    onClick={prevSlide}
                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  
                  <button 
                    onClick={nextSlide}
                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}

              {/* Room Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {roomCategories.slice(currentIndex, currentIndex + 3).map((category, index) => (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.2 }}
                    className="bg-white rounded-xl shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-300"
                  >
                    {/* Room Image */}
                    <div className="relative h-64 bg-gradient-to-br from-amber-100 to-amber-200">
                      {category.images && category.images.length > 0 && category.images[0] ? (
                        <>
                          <img
                            src={getImageUrl(category.images[0].url)}
                            alt={category.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              // Fallback to placeholder if image fails to load
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              target.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                          <div className="hidden w-full h-full bg-gradient-to-br from-amber-200 via-amber-300 to-amber-400 flex items-center justify-center">
                            <div className="text-center text-amber-800">
                              <div className="w-20 h-20 mx-auto mb-3 bg-amber-600 rounded-full flex items-center justify-center">
                                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z" />
                                </svg>
                              </div>
                              <p className="text-sm font-semibold">{category.title}</p>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-amber-200 via-amber-300 to-amber-400 flex items-center justify-center">
                          <div className="text-center text-amber-800">
                            <div className="w-20 h-20 mx-auto mb-3 bg-amber-600 rounded-full flex items-center justify-center">
                              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z" />
                              </svg>
                            </div>
                            <p className="text-sm font-semibold">{category.title}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Room Content */}
                    <div className="p-6">
                      {/* Room Title */}
                      <h3 className="text-3xl font-bold text-gray-900 mb-3 junicode">
                        {category.title}
                      </h3>

                      {/* Room Subtitle/Description */}
                      <p className="text-gray-600 mb-4 leading-relaxed">
                        {(category.shortDescription || category.description).length > 100 
                          ? `${(category.shortDescription || category.description).substring(0, 100)}...`
                          : (category.shortDescription || category.description)
                        }
                      </p>

                      {/* Border/Divider */}
                      <div className="border-t border-gray-200 mb-4"></div>

                      {/* Room Details Icons Row */}
                      <div className="flex items-center justify-evenly mb-4 text-sm text-gray-600">
                        <span className="flex items-center">
                          <Square className="w-4 h-4 mr-1" />
                          {category.squareFeet} sq ft
                        </span>
                        <span className="flex items-center">
                          <Users className="w-4 h-4 mr-1" />
                          {category.maxOccupancy} guests
                        </span>
                        <span className="flex items-center">
                          <Bed className="w-4 h-4 mr-1" />
                          {category.numberOfBeds} bed{category.numberOfBeds > 1 ? 's' : ''}
                        </span>
                      </div>

                      {/* Price and Book Now Button Row */}
                      <div className="flex items-center justify-between">
                        {/* Price */}
                        <div className="text-2xl font-bold text-black junicode">
                          {formatPrice(category.basePrice, 'From NPR')}
                        </div>

                        {/* Check Rate Button */}
                        <Link href={`/rooms/${category.id}`}>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="bg-black border border-black rounded-full text-white font-semibold py-2 px-4  transition-colors duration-200 flex items-center group"
                          >
                            Check Rate
                            <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                          </motion.button>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
