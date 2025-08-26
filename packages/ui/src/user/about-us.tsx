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
    <div className={`py-20 bg-[#f1ebe4] ${className}`}>
      <div className="max-w-7xl mx-auto px-4">
        {/* Top Section - Centered Text */}
        <div className="text-center mb-20">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-2xl text-gray-600 mb-4 junicode"
          >
            Karnali's Premier Hospitality Destination
          </motion.p>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-5xl font-bold text-gray-900 mb-8 junicode"
          >
            Hotel Asian
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-xl max-w-4xl mx-auto leading-relaxed text-justify"
          >
            Hotel Asian, Karnali is a premier hospitality destination that showcases the natural beauty and cultural richness of the Karnali region. We offer authentic experiences with a commitment to sustainability and local community engagement. Discover the untouched beauty of Karnali through our warm hospitality and comfortable accommodations, creating memories that will last a lifetime.
          </motion.p>
        </div>

        {/* Bottom Section - Image and Text Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Side - Image */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="relative"
          >
            <div className="aspect-[4/3] bg-gradient-to-br from-amber-100 to-amber-200 rounded-2xl overflow-hidden shadow-2xl">
              {imgs ? (
                <img src={imgs} alt="Hotel Asian" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-amber-200 via-amber-300 to-amber-400 flex items-center justify-center">
                  <div className="text-center text-amber-800">
                    <div className="w-24 h-24 mx-auto mb-4 bg-amber-600 rounded-full flex items-center justify-center">
                      <span className="text-2xl font-bold">HA</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Right Side - Text Content */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="space-y-6"
          >
            <h2 className="text-4xl font-bold text-gray-900 junicode">
              Hotel Asian
              <span className="block text-3xl font-semibold text-gray-700 mt-2 junicode">
                Karnali Experience
              </span>
            </h2>
            
            <p className="text-xl leading-relaxed text-justify">
              Hotel Asian is a gateway to Karnali's pristine landscapes and authentic cultural experiences, nestled in the heart of this untouched region. Our hotel combines modern comfort with traditional Karnali hospitality, offering guests a unique opportunity to explore the region's natural wonders, local traditions, and warm community spirit. Experience the true essence of Karnali through our dedicated service and authentic local experiences.
            </p>
            
            <Link href="/about">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center text-amber-700 hover:text-amber-800 font-semibold text-lg transition-colors group"
              >
                Read More
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
};