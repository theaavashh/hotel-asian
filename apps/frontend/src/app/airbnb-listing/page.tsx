'use client';

import { useState } from 'react';
import {
  AirbnbListingHeader,
  LuxuryHotelCollage,
  AirbnbListingGallery,
  AirbnbListingInfo,
  RoomDescription,
  AirbnbListingBooking,
  AirbnbListingAmenities,
  AirbnbListingAmenitiesOffered,
  AirbnbListingReviews,
  AirbnbListingLocation,
  AirbnbListingHost
} from './components';

export default function AirbnbListingPage() {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  const images = [
    '/resort-aerial-view.jpg',
    '/resort-aerial-view-2.jpg',
    '/resort-aerial-view-3.jpg',
    '/resort-aerial-view-4.jpg',
    '/resort-aerial-view-5.jpg',
    '/resort-aerial-view-6.jpg'
  ];

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
    setIsGalleryOpen(true);
  };

  const handleCloseGallery = () => {
    setIsGalleryOpen(false);
  };

    return (
    <div className="min-h-screen bg-white">
      <AirbnbListingHeader />
      
      {/* Luxury Hotel Collage Gallery */}
      <LuxuryHotelCollage onImageClick={handleImageClick} />
      
      {/* Main Content Flexbox */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8 mt-8"> 
          {/* Left Column - Listing Info */}
          <div className="flex-1 space-y-8">
            <AirbnbListingInfo />
            <RoomDescription />
            <AirbnbListingHost />
            <AirbnbListingAmenities />
            <AirbnbListingAmenitiesOffered />
          </div>
          
          {/* Right Column - Booking Card */}
          <div className="lg:w-80  flex-shrink-0">
            <div className="sticky top-8">
              <AirbnbListingBooking />
            </div>
          </div>
        </div>
      </div>
      
      {/* Full Screen Gallery Modal */}
      {isGalleryOpen && (
        <div className="fixed inset-0 bg-black z-50">
          <div className="flex items-center justify-center h-full">
            <button
              onClick={handleCloseGallery}
              className="absolute top-4 right-4 text-white text-2xl z-10"
            >
              ✕
            </button>
            <div className="w-full h-full flex items-center justify-center">
              <img
                src={images[selectedImageIndex] || '/resort-aerial-view.jpg'}
                alt="Full screen view"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
