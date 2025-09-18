'use client';

import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TypingAnimation from './TypingAnimation';

// Lazy load HotelNavigation to improve initial bundle size
const HotelNavigation = lazy(() => import('@repo/ui').then(module => ({ default: module.HotelNavigation })));

interface LandingPageProps {
  children: React.ReactNode;
}

export default function LandingPage({ children }: LandingPageProps) {
  const [showLanding, setShowLanding] = useState(true);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Show landing page for 4.5 seconds, then slide up to reveal content
    const timer = setTimeout(() => {
      setShowLanding(false);
      // Small delay before showing content to allow slide animation
      setTimeout(() => {
        setShowContent(true);
      }, 500);
    }, 4500);

    return () => clearTimeout(timer);
  }, []);

  // Memoize animation variants to prevent re-creation
  const slideUpVariant = useMemo(() => ({
    initial: { y: 0 },
    exit: { y: '-100%' },
    transition: { 
      duration: 1.2, 
      ease: [0.25, 0.46, 0.45, 0.94] as const
    }
  }), []);

  const fadeInVariant = useMemo(() => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: 0.5, duration: 0.8 }
  }), []);

  const titleVariant = useMemo(() => ({
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
    transition: { delay: 1, duration: 0.6 }
  }), []);

  const subtitleVariant = useMemo(() => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: 1.5, duration: 0.6 }
  }), []);

  const contentVariant = useMemo(() => ({
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.8 }
  }), []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F2F8FC]">
      {/* Landing Page Overlay */}
      <AnimatePresence mode="wait">
        {showLanding && (
          <motion.div
            {...slideUpVariant}
            className="fixed inset-0 z-50 bg-white flex items-center justify-center"
          >
            <motion.div
              {...fadeInVariant}
              className="text-center"
            >
              <motion.h1
                {...titleVariant}
                className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-4"
                style={{ fontFamily: 'Junicode, serif' }}
              >
                Karnali
              </motion.h1>
              
              {/* Typing Animation for "Top Hotel Destination" */}
              <motion.h2
                {...subtitleVariant}
                className="text-2xl md:text-3xl lg:text-4xl font-light text-gray-700 mb-2 min-h-[3rem] flex items-center justify-center"
                style={{ 
                  fontFamily: 'Junicode, serif',
                  textDecoration: 'none',
                  textUnderlineOffset: 'none'
                }}
              >
                <TypingAnimation 
                  text="Top Hotel Destination" 
                  speed={100} 
                  delay={1500}
                />
              </motion.h2>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        {showContent && (
          <motion.div
            {...contentVariant}
            className="relative z-10"
          >
            <Suspense fallback={<div className="h-16 bg-white" />}>
              <HotelNavigation />
            </Suspense>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}