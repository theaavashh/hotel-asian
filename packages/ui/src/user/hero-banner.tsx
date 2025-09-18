'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export interface HeroBannerProps {
  className?: string;
  leftImage?: string;
  rightImage?: string;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ 
  className, 
  leftImage, 
  rightImage 
}) => {
  return (
    <div className={`relative min-h-screen ${className}`}>
      {/* Three-Panel Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 h-screen">
        
        {/* Left Panel - Hotel Building */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative overflow-hidden"
        >
          <div className="absolute inset-0">
            {leftImage ? (
              <img 
                src={leftImage} 
                alt="Hotel Asian Building" 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="w-32 h-32 mx-auto mb-6 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <span className="text-4xl font-bold font-bricolage">HA</span>
                  </div>
                  <p className="text-xl font-medium">Hotel Asian</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Middle Panel - Promotional Text */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="bg-gradient-to-br from-amber-800 to-amber-900 flex flex-col justify-center items-center p-12 relative"
        >
          {/* Golden Border */}
          <div className="absolute inset-4 border-2 border-amber-300 rounded-lg"></div>
          
          <div className="text-center space-y-8 z-10">
            {/* Welcome Text */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <h2 className="text-sm font-medium tracking-widest text-amber-200 uppercase">
                Welcome to Hotel Asian
              </h2>
            </motion.div>

            {/* Main Descriptive Text */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="space-y-4"
            >
              <h3 className="text-3xl lg:text-4xl font-light text-white leading-relaxed">
                Amid Dense Greenery,
              </h3>
              <h3 className="text-3xl lg:text-4xl font-light text-white leading-relaxed">
                Tranquil Surroundings,
              </h3>
              <h3 className="text-3xl lg:text-4xl font-light text-white leading-relaxed">
                Serene Ambiance.
              </h3>
            </motion.div>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="pt-8"
            >
              <Link href="/about">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="group inline-flex items-center bg-white text-amber-800 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:bg-amber-50 shadow-lg hover:shadow-xl"
                >
                  Explore the Hotel
                  <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform duration-300" />
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Right Panel - Person with Mountain View */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          className="relative overflow-hidden"
        >
          <div className="absolute inset-0">
            {rightImage ? (
              <img 
                src={rightImage} 
                alt="Mountain View from Hotel" 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-green-400 via-green-500 to-blue-500 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="w-24 h-24 mx-auto mb-4 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <span className="text-2xl">🏔️</span>
                  </div>
                  <p className="text-lg font-medium">Mountain Views</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Overlay for better text contrast if needed */}
          <div className="absolute inset-0 bg-black bg-opacity-10"></div>
        </motion.div>
      </div>

      {/* Optional: Floating Elements */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20">
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="w-4 h-4 bg-amber-400 rounded-full"
        ></motion.div>
      </div>
    </div>
  );
};

