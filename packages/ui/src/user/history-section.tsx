'use client';

import React from 'react';
import { motion } from 'framer-motion';

export interface HistorySectionProps {
  className?: string;
  backgroundImage?: string;
  title?: string;
  content?: string;
}

export const HistorySection: React.FC<HistorySectionProps> = ({ 
  className, 
  backgroundImage,
  title = "HISTORY",
  content = "Hotel Asian was founded with a vision to provide authentic hospitality experiences in the heart of Nepal. Established by a passionate team of hospitality professionals, our journey began with a simple mission: to create a space where guests could experience the rich cultural heritage and natural beauty of the Karnali region. Over the years, we have grown from a small family-run establishment to a premier destination, while maintaining our commitment to traditional values and sustainable practices. Today, we continue to serve our community and guests with the same dedication and warmth that has defined us since our founding."
}) => {
  return (
    <div className={`relative py-24 overflow-hidden ${className}`}>
      {/* Background Image */}
      <div className="absolute inset-0">
        {backgroundImage ? (
          <img 
            src={backgroundImage} 
            alt="Hotel History Background" 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-amber-900 via-amber-800 to-amber-700"></div>
        )}
        {/* Dark overlay for better text contrast */}
        <div className="absolute inset-0 bg-black bg-opacity-60"></div>
      </div>

      {/* Decorative Corner Elements */}
      <div className="absolute top-8 left-8 w-16 h-16 border-l-2 border-t-2 border-amber-300 opacity-60">
        <div className="w-full h-full relative">
          <div className="absolute top-2 left-2 w-2 h-2 bg-amber-300 rounded-full"></div>
          <div className="absolute top-4 left-4 w-1 h-1 bg-amber-300 rounded-full"></div>
        </div>
      </div>
      
      <div className="absolute top-8 right-8 w-16 h-16 border-r-2 border-t-2 border-amber-300 opacity-60">
        <div className="w-full h-full relative">
          <div className="absolute top-2 right-2 w-2 h-2 bg-amber-300 rounded-full"></div>
          <div className="absolute top-4 right-4 w-1 h-1 bg-amber-300 rounded-full"></div>
        </div>
      </div>
      
      <div className="absolute bottom-8 left-8 w-16 h-16 border-l-2 border-b-2 border-amber-300 opacity-60">
        <div className="w-full h-full relative">
          <div className="absolute bottom-2 left-2 w-2 h-2 bg-amber-300 rounded-full"></div>
          <div className="absolute bottom-4 left-4 w-1 h-1 bg-amber-300 rounded-full"></div>
        </div>
      </div>
      
      <div className="absolute bottom-8 right-8 w-16 h-16 border-r-2 border-b-2 border-amber-300 opacity-60">
        <div className="w-full h-full relative">
          <div className="absolute bottom-2 right-2 w-2 h-2 bg-amber-300 rounded-full"></div>
          <div className="absolute bottom-4 right-4 w-1 h-1 bg-amber-300 rounded-full"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-8 text-center">
        {/* Title */}
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true }}
          className="text-6xl md:text-7xl font-bold text-white tracking-widest mb-8 font-bricolage"
        >
          {title}
        </motion.h2>

        {/* Decorative Separator */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          whileInView={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
          viewport={{ once: true }}
          className="flex items-center justify-center mb-12"
        >
          <div className="w-16 h-px bg-amber-300"></div>
          <div className="mx-6 relative">
            <div className="w-12 h-12 border-2 border-amber-300 rounded-full flex items-center justify-center">
              <div className="w-6 h-6 bg-amber-300 rounded-full"></div>
            </div>
            <div className="absolute inset-0 border border-amber-300 rounded-full scale-75"></div>
          </div>
          <div className="w-16 h-px bg-amber-300"></div>
        </motion.div>

        {/* Content Paragraph */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
          viewport={{ once: true }}
          className="text-white text-lg md:text-xl leading-relaxed text-justify max-w-3xl mx-auto"
        >
          {content}
        </motion.div>
      </div>
    </div>
  );
};

