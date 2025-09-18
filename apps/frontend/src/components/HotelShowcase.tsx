'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

export interface HotelShowcaseProps {
  className?: string;
  starRating?: number;
  headerText?: string;
  hotelName?: string;
  description1?: string;
  description2?: string;
  topImage?: string;
  bottomImage?: string;
  topImageAlt?: string;
  bottomImageAlt?: string;
}

export const HotelShowcase: React.FC<HotelShowcaseProps> = ({
  className,
  headerText = "WE SERVE WITH HEART",
  hotelName = "Hotel Asian",
  description1 = "Experience a warm and inviting stay at our charming hotel in the heart of Nepal's Karnali region, combined with excellent service to make your stay truly memorable. Enjoy spacious and comfortable rooms, delicious dining options, a refreshing pool, and a fitness center. Explore the region's attractions easily from our convenient location.",
  description2 = "At Hotel Asian, our mission is to provide exceptional hospitality and create unforgettable experiences for our guests. We look forward to welcoming you and ensuring your stay exceeds all expectations.",
  topImage = "/hotel_asian.jpg",
 
  
}) => {
  return (
    <div className={`py-24 bg-white bricolage-grotesque ${className} -mt-24 `}>
      <div className="max-w-7xl mx-auto px-8 mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          
          {/* Left Column - Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            

            {/* Header Text */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
              viewport={{ once: true }}
            >
              <p className="text-lg font-medium text-gray-600 uppercase tracking-wider ">
                {headerText}
              </p>
            </motion.div>

            {/* Hotel Name */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
              viewport={{ once: true }}
              className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight font-bricolage text-justify"
            >
              {hotelName}
            </motion.h1>

            {/* First Description */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
              viewport={{ once: true }}
              className="text-md md:text-xl text-gray-700 leading-relaxed text-justify"
            >
              {description1}
            </motion.p>

            {/* Second Description */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
              viewport={{ once: true }}
              className="text-md md:text-xl text-gray-700 leading-relaxed text-justify"
            >
              {description2}
            </motion.p>
          </motion.div>

          {/* Right Column - Images */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            {/* Top Image - Hotel Room */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
              viewport={{ once: true }}
              className="relative overflow-hidden rounded-lg shadow-lg mt-24"
            >
              <img
                src={topImage}
                alt="Hotel Asian"
                className="w-full h-96 object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            </motion.div>

           
          </motion.div>
        </div>
      </div>
    </div>
  );
};
