'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export interface AboutUsProps {
  className?: string;
  imgs?: string;
}

export const AboutUs: React.FC<AboutUsProps> = ({ className, imgs }) => {
  return (
    <div className={`py-24 bg-gradient-to-br from-[#f8f6f3] to-[#f1ebe4] ${className}`}>
      <div className="max-w-8xl mx-auto px-6">
        
        {/* Two-Grid Layout with Background Image */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center min-h-[80vh]">
          
          {/* Left Grid - Hero Content with Background Image */}
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="relative space-y-8"
          >
            {/* Background Image */}
            <div className="absolute inset-0 -z-10">
              <div className="aspect-[4/5] bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl overflow-hidden shadow-2xl">
                {imgs ? (
                  <img  
                    src={imgs} 
                    alt="Hotel Asian" 
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" 
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-gray-200 via-gray-300 to-gray-400 flex items-center justify-center">
                    <div className="text-center text-gray-600">
                      <div className="w-32 h-32 mx-auto mb-6 bg-black rounded-full flex items-center justify-center">
                        <span className="text-4xl font-bold text-white font-bricolage">HA</span>
                      </div>
                      <p className="text-lg font-medium">Hotel Asian</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Content positioned over the image */}
            <div className="relative z-10 space-y-8">
              {/* Subtitle */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="inline-block"
              >
                <span className="px-4 py-2 bg-black text-white text-sm font-medium tracking-wider uppercase rounded-full">
                  Karnali's Premier Destination
                </span>
              </motion.div>

              {/* Main Title */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-6xl lg:text-7xl font-bold leading-tight"
              >
                <span className="font-bricolage text-gray-900">Hotel Asian</span>
              </motion.h1>

              {/* CTA Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="pt-4"
              >
                <Link href="/about">
                  <motion.button
                    whileHover={{ scale: 1.05, x: 5 }}
                    whileTap={{ scale: 0.95 }}
                    className="group inline-flex items-center bg-black text-white px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:bg-gray-800 shadow-lg hover:shadow-xl"
                  >
                    Discover Our Story
                    <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform duration-300" />
                  </motion.button>
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* Right Grid - Description Content */}
          <motion.div
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="space-y-8"
          >
            {/* Description */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="space-y-6"
            >
              <p className="text-xl lg:text-2xl leading-relaxed text-gray-700 font-light">
                A premier hospitality destination that showcases the natural beauty and cultural richness of the Karnali region.
              </p>
              
              <p className="text-lg leading-relaxed text-gray-600">
                We offer authentic experiences with a commitment to sustainability and local community engagement. Discover the untouched beauty of Karnali through our warm hospitality and comfortable accommodations, creating memories that will last a lifetime.
              </p>
            </motion.div>

          </motion.div>
        </div>
      </div>
    </div>
  );
};