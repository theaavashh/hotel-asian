'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Filter, Star, Calendar, Users, Bed, Wifi, Car, Utensils } from 'lucide-react';

interface Hotel {
  id: string;
  name: string;
  location: string;
  image: string;
  rating: number;
  price: string;
  currency: string;
  amenities: string[];
  description: string;
}

const sampleHotels: Hotel[] = [
  {
    id: '1',
    name: 'Hotel Asian - Nagarkot',
    location: 'Nagarkot, Nepal',
    image: '/img-1.jpg',
    rating: 4.8,
    price: '2,500',
    currency: 'NPR',
    amenities: ['Free WiFi', 'Restaurant', 'Mountain View', 'Parking'],
    description: 'Experience luxury hospitality with breathtaking Himalayan views at our premium mountain resort.'
  },
  {
    id: '2',
    name: 'Hotel Asian - Kathmandu',
    location: 'Kathmandu, Nepal',
    image: '/img-2.jpg',
    rating: 4.6,
    price: '3,200',
    currency: 'NPR',
    amenities: ['Free WiFi', 'Restaurant', 'City View', 'Spa'],
    description: 'Modern comfort meets traditional Nepalese hospitality in the heart of the capital city.'
  },
  {
    id: '3',
    name: 'Hotel Asian - Pokhara',
    location: 'Pokhara, Nepal',
    image: '/img-3.jpg',
    rating: 4.7,
    price: '2,800',
    currency: 'NPR',
    amenities: ['Free WiFi', 'Restaurant', 'Lake View', 'Garden'],
    description: 'Serene lakeside retreat offering tranquility and stunning views of the Annapurna range.'
  }
];

export default function HotelRatesPage() {
  const [sortBy, setSortBy] = useState('relevance');
  const [showFilters, setShowFilters] = useState(false);

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />);
    }
    
    if (hasHalfStar) {
      stars.push(<Star key="half" className="w-4 h-4 fill-yellow-400 text-yellow-400" />);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />);
    }

    return stars;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Select A Hotel</h1>
              <p className="text-gray-600 mt-2">Find the perfect accommodation for your stay</p>
            </div>
            
            {/* Sort and Filter Controls */}
            <div className="flex items-center space-x-4 mt-4 sm:mt-0">
              {/* Sort Dropdown */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="relevance">Sort By: Relevance</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Rating</option>
                  <option value="distance">Distance</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>

              {/* Filters Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2 bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <Filter className="w-4 h-4" />
                <span>Filters</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option>Any Price</option>
                  <option>Under NPR 2,000</option>
                  <option>NPR 2,000 - 3,000</option>
                  <option>Over NPR 3,000</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option>Any Rating</option>
                  <option>4+ Stars</option>
                  <option>3+ Stars</option>
                  <option>2+ Stars</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option>Any Amenities</option>
                  <option>Free WiFi</option>
                  <option>Restaurant</option>
                  <option>Parking</option>
                  <option>Spa</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option>Any Location</option>
                  <option>Nagarkot</option>
                  <option>Kathmandu</option>
                  <option>Pokhara</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hotel Listings */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {sampleHotels.map((hotel) => (
            <div key={hotel.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="flex flex-col lg:flex-row">
                {/* Hotel Image */}
                <div className="lg:w-1/3">
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    className="w-full h-64 lg:h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://via.placeholder.com/400x300/f3f4f6/6b7280?text=Hotel+Image';
                    }}
                  />
                </div>

                {/* Hotel Details */}
                <div className="lg:w-2/3 p-6">
                  <div className="flex flex-col h-full">
                    {/* Header Section */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h2 className="text-2xl font-bold text-gray-900 mb-2 font-bricolage">{hotel.name}</h2>
                          <div className="flex items-center space-x-4 mb-3">
                            <div className="flex items-center space-x-1">
                              {renderStars(hotel.rating)}
                              <span className="text-sm text-gray-600 ml-2">{hotel.rating}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                              <span className="text-sm">{hotel.location}</span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Price Section */}
                        <div className="text-right ml-4">
                          <div className="text-3xl font-bold text-blue-600">
                            From {hotel.currency} {hotel.price}
                          </div>
                          <div className="text-sm text-gray-600">Per Night</div>
                          <div className="text-xs text-gray-500">Excluding taxes and fees</div>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-gray-700 mb-4">{hotel.description}</p>

                      {/* Amenities */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {hotel.amenities.map((amenity, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            {amenity === 'Free WiFi' && <Wifi className="w-3 h-3 mr-1" />}
                            {amenity === 'Restaurant' && <Utensils className="w-3 h-3 mr-1" />}
                            {amenity === 'Parking' && <Car className="w-3 h-3 mr-1" />}
                            {amenity}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Section */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          Check-in: Flexible
                        </span>
                        <span className="flex items-center">
                          <Users className="w-4 h-4 mr-1" />
                          Guests: 2
                        </span>
                        <span className="flex items-center">
                          <Bed className="w-4 h-4 mr-1" />
                          Room: 1
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <Link
                          href={`/rooms/${hotel.id}`}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Details
                        </Link>
                        <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium">
                          VIEW RATES
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Load More Button */}
        <div className="text-center mt-8">
          <button className="bg-white border-2 border-blue-600 text-blue-600 px-8 py-3 rounded-lg hover:bg-blue-600 hover:text-white transition-colors duration-200 font-medium">
            Load More Hotels
          </button>
        </div>
      </div>
    </div>
  );
}
