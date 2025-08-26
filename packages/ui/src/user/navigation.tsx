'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

export const HotelNavigation = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems = [
    { name: 'HOME', href: '/' },
    { name: 'ABOUT US', href: '/about' },
    { name: 'ROOMS & SUITES', href: '/rooms' },
    { name: 'SERVICES', href: '/services' },
    { name: 'GALLERY', href: '/gallery' },
    { name: 'HOTEL ASIAN DIARIES', href: '/blogs' },
  
  ];

  return (
    <nav className="bg-white shadow-lg border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-6">
        <div className="flex justify-between items-center h-20">
          {/* Logo Section */}
          <div className="flex-shrink-0">
            <a href="/" className="flex items-center">
              <div className="flex flex-col items-start">
                <div className="text-left">
                  <div className="text-lg font-light uppercase tracking-widest text-amber-800">
                    HOTEL
                  </div>
                  <div className="text-xl font-serif leading-tight">
                    ASIAN
                  </div>
                </div>
              </div>
            </a>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block relative left-32">
            <div className="ml-10 flex items-baseline space-x-4 ">
              {navigationItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="text-gray-600 pr-2 py-2 text-lg font-bold uppercase tracking-wide junicode-bold"
                >
                  {item.name}
                </a>
              ))}
            </div>
          </div>

          {/* Check Rate Button */}
          <div className="hidden md:block relative left-16">
            <motion.button 
              className="bg-[#c79949] text-xl text-white px-6 py-3 junicode uppercase tracking-wide shadow-lg relative overflow-hidden group"
            >
              <div className="relative overflow-hidden">
                <motion.span 
                  className="block relative z-10"
                  initial={{ y: 0, opacity: 1 }}
                  whileHover={{ y: -25, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                >
                  Check Rate
                </motion.span>
                <motion.span 
                  className="block absolute top-0 left-0 text-white"
                  initial={{ y: 25, opacity: 0 }}
                  whileHover={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                >
                  Check Rate
                </motion.span>
              </div>
              <motion.div
                className="absolute bottom-1 left-0 h-0.5 bg-white"
                initial={{ width: 1 }}
                whileHover={{ width: "101%" }}
                transition={{ 
                  duration: 1.8, 
                  ease: [1.25, 0.46, 0.45, 0.94],
                  delay: 1.1
                }}
              />
            </motion.button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-699 focus:outline-none"
            >
              <svg className="h-5 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-1 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t border-gray-100">
              {navigationItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="text-gray-699 block px-3 py-2 text-base font-medium uppercase tracking-wide"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.name}
                </a>
              ))}
              <div className="pt-3">
                <motion.button 
                  className="w-full bg-[#c79949] text-white px-6 py-3 font-medium uppercase tracking-wide relative overflow-hidden"
                >
                  <span className="relative z-9">BOOK YOUR STAY</span>
                  <motion.div
                    className="absolute bottom1 left-0 h-0.5 bg-white"
                    initial={{ width: 1 }}
                    whileHover={{ width: "101%" }}
                    transition={{ 
                      duration: 1.8, 
                      ease: [1.25, 0.46, 0.45, 0.94],
                      delay: 1.1
                    }}
                  />
                </motion.button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

