'use client';

import React, { useEffect, useState } from 'react';
import { BannerModal, PromotionalBanner } from './banner-modal';

export interface BannerProviderProps {
  children: React.ReactNode;
  apiEndpoint?: string;
  className?: string;
  showOnLoad?: boolean;
  delay?: number;
}

export const BannerProvider: React.FC<BannerProviderProps> = ({ 
  children, 
  apiEndpoint = 'http://localhost:5000/api/banners/active',
  className = '',
  showOnLoad = true,
  delay = 1000
}) => {
  const [activeBanner, setActiveBanner] = useState<PromotionalBanner | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActiveBanner();
  }, [apiEndpoint]);

  useEffect(() => {
    if (showOnLoad && activeBanner && delay > 0) {
      const timer = setTimeout(() => {
        setIsModalOpen(true);
      }, delay);
      
      return () => clearTimeout(timer);
    } else if (showOnLoad && activeBanner) {
      setIsModalOpen(true);
    }
  }, [activeBanner, showOnLoad, delay]);

  const fetchActiveBanner = async () => {
    try {
      setLoading(true);
      
      const response = await fetch(apiEndpoint);
      
      if (!response.ok) {
        console.warn('Failed to fetch active banner:', response.status);
        return;
      }

      const data = await response.json();
      
      if (data.banner && data.banner.isActive) {
        setActiveBanner(data.banner);
      }
    } catch (error) {
      console.error('Error fetching active banner:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleOpenModal = () => {
    if (activeBanner) {
      setIsModalOpen(true);
    }
  };

  return (
    <>
      {children}
      
      {/* Banner Modal */}
      {activeBanner && (
        <BannerModal
          banner={activeBanner}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          className={className}
        />
      )}
      
      {/* Optional: Add a button to manually open the banner */}
      {activeBanner && !showOnLoad && (
        <button
          onClick={handleOpenModal}
          className="fixed bottom-4 right-4 z-40 bg-red-600 text-white px-4 py-2 rounded-full shadow-lg hover:bg-red-700 transition-colors"
          title="View Special Offer"
        >
          🎉 Special Offer
        </button>
      )}
    </>
  );
};
