'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export interface CleanHeroSectionProps {
  className?: string;
  badge?: string;
  title?: string;
  buttonText?: string;
  buttonLink?: string;
  description1?: string;
  description2?: string;
}

export const CleanHeroSection: React.FC<CleanHeroSectionProps> = ({
  className,
  badge = "KARNALI'S PREMIER DESTINATION",
  title = "Hotel Asian",
  buttonText = "Discover Our Story",
  buttonLink = "/about",
  description1 = "A premier hospitality destination that showcases the natural beauty and cultural richness of the Karnali region.",
  description2 = "We offer authentic experiences with a commitment to sustainability and local community engagement. Discover the untouched beauty of Karnali through our warm hospitality and comfortable accommodations, creating memories that will last a lifetime."
}) => {
  return (
    <div className={`py-24 bg-[#F8F7F5] ${className}`}>
      <div className="max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
              viewport={{ once: true }}
            >
              <span className="inline-block bg-black text-white px-6 py-3 rounded-full text-sm font-bold uppercase tracking-wider">
                {badge}
              </span>
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              viewport={{ once: true }}
              className="text-6xl lg:text-7xl font-bold text-gray-900 leading-tight font-bricolage"
            >
              {title}
            </motion.h1>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
              viewport={{ once: true }}
              className="pt-4"
            >
              <Link href={buttonLink}>
                <motion.button
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                  className="group inline-flex items-center bg-black text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 hover:bg-gray-800 shadow-lg hover:shadow-xl"
                >
                  {buttonText}
                  <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform duration-300" />
                </motion.button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Right Column */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            {/* First Description */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
              viewport={{ once: true }}
              className="text-xl lg:text-2xl text-gray-700 leading-relaxed font-light"
            >
              {description1}
            </motion.p>

            {/* Second Description */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
              viewport={{ once: true }}
              className="text-lg lg:text-xl text-gray-600 leading-relaxed"
            >
              {description2}
            </motion.p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
