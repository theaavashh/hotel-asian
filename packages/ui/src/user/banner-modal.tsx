'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export interface PromotionalBanner {
  id?: string;
  title: string;
  subtitle: string;
  discount?: string;
  description?: string;
  location?: string;
  validUntil?: string;
  email?: string;
  phoneNumbers?: string;
  images?: Array<{
    id: string;
    image: string;
    order: number;
  }>;
  imageUrl?: string; // Keep for backward compatibility
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BannerModalProps {
  banner: PromotionalBanner | null;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export const BannerModal: React.FC<BannerModalProps> = ({ 
  banner, 
  isOpen, 
  onClose, 
  className = '' 
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen && banner) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [isOpen, banner]);

  if (!isOpen || !banner) return null;

  const phoneNumbersArray = banner.phoneNumbers ? banner.phoneNumbers.split(',').map(phone => phone.trim()) : [];

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${className}`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className={`relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden transform transition-all duration-300 ${
        isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
      }`}>
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 bg-white bg-opacity-90 rounded-full flex items-center justify-center hover:bg-opacity-100 transition-all shadow-lg"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        <div className="flex flex-col md:flex-row h-full">
          {/* Left Side - Image */}
          <div className="md:w-1/2 h-64 md:h-auto relative overflow-hidden">
            <img
              src={banner.images && banner.images.length > 0 && banner.images[0]
                ? (banner.images[0].image.startsWith('http') ? banner.images[0].image : `http://localhost:5000${banner.images[0].image}`)
                : banner.imageUrl || 'https://via.placeholder.com/400x300/f3f4f6/6b7280?text=Hotel+Image'
              }
              alt={banner.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = 'https://via.placeholder.com/400x300/f3f4f6/6b7280?text=Hotel+Image';
              }}
            />
            {/* Overlay for better text readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>

          {/* Right Side - Content */}
          <div className="md:w-1/2 p-8 flex flex-col justify-center">
            <div className="text-center md:text-left">
              {/* Title */}
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
                {banner.title}
              </h1>

              {/* Discount Badge */}
              {banner.discount && (
                <div className="inline-block bg-red-600 text-white px-6 py-3 rounded-lg text-xl font-bold mb-4">
                  {banner.discount}
                </div>
              )}

              {/* Subtitle */}
              <p className="text-xl text-gray-700 mb-2">
                {banner.subtitle}
              </p>

              {/* Valid Until */}
              {banner.validUntil && (
                <p className="text-red-600 font-medium mb-4">
                  till {new Date(banner.validUntil).toLocaleDateString('en-US', { 
                    day: 'numeric', 
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              )}

              {/* Description */}
              {banner.description && (
                <p className="text-lg text-gray-600 mb-4">
                  {banner.description}
                </p>
              )}

              {/* Location */}
              {banner.location && (
                <p className="text-red-600 font-semibold text-lg mb-6">
                  {banner.location}
                </p>
              )}

              {/* Divider */}
              <hr className="border-gray-300 mb-6" />

              {/* Contact Information */}
              {(banner.email || banner.phoneNumbers) && (
                <div className="space-y-3">
                  <p className="text-gray-700 font-medium">For Reservation:</p>
                  
                  {/* Email */}
                  {banner.email && (
                    <div className="flex items-center justify-center md:justify-start space-x-2">
                      <span className="text-gray-600">📧</span>
                      <a 
                        href={`mailto:${banner.email}`}
                        className="text-blue-600 hover:text-blue-800 underline"
                      >
                        {banner.email}
                      </a>
                    </div>
                  )}

                  {/* Phone Numbers */}
                  {banner.phoneNumbers && phoneNumbersArray.length > 0 && (
                    <div className="flex items-center justify-center md:justify-start space-x-2">
                      <span className="text-gray-600">📞</span>
                      <div className="flex flex-wrap gap-2">
                        {phoneNumbersArray.map((phone, index) => (
                          <a
                            key={index}
                            href={`tel:${phone}`}
                            className="text-blue-600 hover:text-blue-800 underline"
                          >
                            {phone}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
