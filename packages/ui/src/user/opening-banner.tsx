'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export interface OpeningBannerData {
  id: string;
  imageUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OpeningBannerProps {
  className?: string;
  apiEndpoint?: string;
  showOnLoad?: boolean;
  delay?: number;
}

export const OpeningBanner: React.FC<OpeningBannerProps> = ({ 
  className = '',
  apiEndpoint = 'http://localhost:5000/api/opening-banner',
  showOnLoad = true,
  delay = 1000
}) => {
  const [banner, setBanner] = useState<OpeningBannerData | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check if this is the user's first visit
  const isFirstVisit = () => {
    if (typeof window === 'undefined') return true; // SSR fallback
    
    const hasVisited = localStorage.getItem('hotel-asian-diary-visited');
    return !hasVisited;
  };

  // Mark user as having visited
  const markAsVisited = () => {
    if (typeof window === 'undefined') return; // SSR fallback
    
    localStorage.setItem('hotel-asian-diary-visited', 'true');
  };

  useEffect(() => {
    fetchOpeningBanner();
  }, [apiEndpoint]);

  useEffect(() => {
    console.log('🎯 Visibility effect triggered:', { showOnLoad, banner, delay, isFirstVisit: isFirstVisit() });
    
    // Only show banner if it's the first visit
    if (showOnLoad && banner && banner.isActive && isFirstVisit() && delay > 0) {
      console.log('⏰ Setting timer for banner display in', delay, 'ms');
      const timer = setTimeout(() => {
        console.log('🚀 Showing banner after delay (first visit)');
        setIsVisible(true);
      }, delay);
      
      return () => clearTimeout(timer);
    } else if (showOnLoad && banner && banner.isActive && isFirstVisit()) {
      console.log('🚀 Showing banner immediately (first visit)');
      setIsVisible(true);
    } else if (!isFirstVisit()) {
      console.log('👤 User has visited before, not showing banner');
    } else {
      console.log('❌ Banner conditions not met:', { 
        showOnLoad, 
        hasBanner: !!banner, 
        isActive: banner?.isActive, 
        hasImage: !!banner?.imageUrl,
        isFirstVisit: isFirstVisit()
      });
    }
  }, [banner, showOnLoad, delay]);

  const fetchOpeningBanner = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching opening banner from:', apiEndpoint);
      
      const response = await fetch(apiEndpoint);
      
      if (!response.ok) {
        console.warn('Failed to fetch opening banner:', response.status);
        return;
      }

      const data = await response.json();
      console.log('📊 Opening banner response:', data);
      
      if (data.success && data.banner) {
        console.log('✅ Setting banner:', data.banner);
        setBanner(data.banner);
      } else {
        console.log('ℹ️ No active banner found');
      }
    } catch (error) {
      console.error('❌ Error fetching opening banner:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setIsVisible(false);
    // Mark user as having visited when they close the banner
    markAsVisited();
  };

  // Don't render anything if not first visit or if banner conditions aren't met
  if (loading || !banner || !banner.isActive || !banner.imageUrl || !isFirstVisit()) {
    return null;
  }

  return (
    <>
      {isVisible && (
        <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${className}`}>
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />
          
          {/* Banner Modal */}
          <div className="relative max-w-4xl w-full max-h-[90vh] overflow-hidden transform transition-all duration-300 scale-100 opacity-100">
            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 z-10 w-8 h-8 bg-white bg-opacity-90 rounded-full flex items-center justify-center hover:bg-opacity-100 transition-all shadow-lg"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>

            {/* Banner Image */}
            <div className="relative overflow-hidden rounded-2xl shadow-2xl">
              <img
                src={banner.imageUrl}
                alt="Opening Banner"
                className="w-full h-auto object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://via.placeholder.com/800x600/f3f4f6/6b7280?text=Opening+Banner';
                }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
