
'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRightIcon } from 'lucide-react';

// Constants
const CAROUSEL_INTERVAL = 5000;
const ANIMATION_DURATION = 2.0;
const EXIT_DURATION = 0.5;
const SCALE_DURATION = 15;

// Interfaces
export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  images: BannerImage[];
}

export interface BannerImage {
  id: string;
  image: string;
}

// Components
const LoadingSkeleton = () => (
  <section className="relative min-h-screen bg-gradient-to-br from-gray-800 to-gray-900">
    <div className="absolute inset-0 bg-gradient-to-r from-gray-700 via-gray-800 to-gray-700 animate-pulse" />
    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center z-20">
      <div className="h-20 md:h-24 bg-gray-600 rounded-lg mb-6 w-96 md:w-[32rem] animate-pulse" />
      <div className="h-8 bg-gray-600 rounded-lg mb-12 w-80 md:w-96 animate-pulse" />
      <div className="h-14 bg-gray-600 rounded-lg w-40 animate-pulse" />
    </div>
  </section>
 );

const FallbackBanner = () => (
  <section className="relative min-h-[80vh] bg-gradient-to-br from-amber-800 via-amber-700 to-amber-600 overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-r from-amber-900/20 via-amber-800/20 to-amber-700/20" />
    
    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center z-20">
      <h1 className="text-5xl md:text-7xl font-bold text-white tracking-wide mb-10 junicode">
        HOTEL ASIAN
      </h1>
      
      <h3 className="text-xl md:text-2xl text-white/90 mb-8 max-w-2xl mx-auto">
        Experience luxury, comfort, and unforgettable moments at our world-class resort
      </h3>
      <motion.button 
        className="text-amber-800 text-lg font-semibold py-3 px-8 rounded-lg shadow-lg hover:bg-gray-100 transition-colors"
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
      >
        <span className="relative z-10">
          ENQUIRE NOW <ArrowRightIcon className="w-4 h-4 inline-block ml-3" />
        </span>
      </motion.button>
    </div>
  </section>
);

const EnquireButton = ({ isHovered }: { isHovered: boolean }) => (
  <motion.button 
    className="text-white text-lg font-semibold py-3 px-8 rounded-lg shadow-lg transition-colors"
    whileHover={{ scale: 1.02 }}
    transition={{ duration: 0.2 }}
  >
    <span className="relative z-10">
      ENQUIRE NOW <ArrowRightIcon className="w-4 h-4 inline-block ml-3" />
    </span>
    <motion.div
      className="absolute bottom-0 left-10 h-0.5 bg-amber-800"
      initial={{ width: 0 }}
      animate={{ width: isHovered ? "80%" : 0 }}
      transition={{ 
        duration: 0.8, 
        ease: [0.25, 0.46, 0.45, 0.94],
        delay: 0.1
      }}
    />
  </motion.button>
);

const BannerContent = ({ banner }: { banner: Banner }) => (
  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center z-20 w-full max-w-none">
    <h1 className="text-5xl md:text-7xl font-bold text-white tracking-wide mb-5 junicode">
      {banner.title}
    </h1>
    
    <h3 className="text-2xl md:text-4xl text-white font-bold mb-8 leading-relaxed junicode text-center max-w-4xl mx-auto">
      {banner.subtitle}
    </h3>
  </div>
);

// Main Component
export const HeroSection = ({ banners }: { banners?: Banner[] }) => {
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);


  const displayBanners = banners || [];
  const currentBanner = useMemo(() => displayBanners[currentBannerIndex], [displayBanners, currentBannerIndex]);
  const currentImage = useMemo(() => currentBanner?.images[currentImageIndex], [currentBanner, currentImageIndex]);

  const advanceCarousel = useCallback(() => {
    if (!displayBanners.length || !currentBanner) return;
    
    if (currentImageIndex < currentBanner.images.length - 1) {
      setCurrentImageIndex(prev => prev + 1);
    } else {
      setCurrentBannerIndex(prev => (prev + 1) % displayBanners.length);
      setCurrentImageIndex(0);
    }
  }, [displayBanners.length, currentBanner, currentImageIndex]);

  // Auto-advance carousel
  useEffect(() => {
    if (!displayBanners.length) return;

    const interval = setInterval(advanceCarousel, CAROUSEL_INTERVAL);
    return () => clearInterval(interval);
  }, [advanceCarousel, displayBanners.length]);

  // Reset image index when banner changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [currentBannerIndex]);

  if (!displayBanners.length) return <FallbackBanner />;
  if (!currentBanner?.images?.length) return null;

  return (
    <section className="relative min-h-[80vh] bg-cover bg-center bg-no-repeat overflow-hidden bg-gray-900 banner-carousel">
      <div className="w-full max-w-none mx-auto">
        <AnimatePresence mode="sync">
          <motion.div
            key={`${currentBanner.id}-${currentImage?.id}`}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: currentImage ? ANIMATION_DURATION : EXIT_DURATION,
              ease: [0.25, 0.46, 0.45, 0.94]
            }}
          >
            {currentImage && (
              <motion.img
                src={currentImage.image}
                alt={`${currentBanner.title} - ${currentBanner.subtitle}`}
                className="w-full h-full object-cover"
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.08, 1.05] }}
                transition={{
                  duration: SCALE_DURATION,
                  ease: "easeInOut",
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/30 to-black/40" />
          </motion.div>
        </AnimatePresence>
        
        <BannerContent banner={currentBanner} />
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2">
          <EnquireButton isHovered={isHovered} />
        </div>
      </div>
    </section>
  );
};

// Default export for backward compatibility
export default HeroSection;