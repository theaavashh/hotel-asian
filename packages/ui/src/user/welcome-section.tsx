'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export interface WelcomeSectionProps {
  className?: string;
  mainTitle?: string;
  subtitle?: string;
  description?: string;
  boldIntro?: string;
  ownerLine?: string;
  ctaTitle?: string;
  ctaSubtitle?: string;
  buttonText?: string;
  buttonLink?: string;
}

export const WelcomeSection: React.FC<WelcomeSectionProps> = ({ 
  className,
  mainTitle = "WELCOME TO",
  subtitle = "HOTEL ASIAN",
  description = "WEDDINGS & EVENTS",
  boldIntro = "Imagine celebrating your special moments in a luxurious, enchanting venue surrounded by the natural beauty of Nepal's Karnali region— where traditional hospitality meets modern elegance.",
  bodyText = "At Hotel Asian, we specialize in creating unforgettable experiences, whether your vision is traditional, modern, or a perfect blend of both. With customizable packages and the freedom to design your celebration exactly how you envision, we offer you the ideal venue to make your special day as unique as you are. Best of all, we host only one major event per day, ensuring your celebration gets the exclusive attention it deserves.",
  ownerLine = "Let our experienced team and dedicated staff bring your dream celebration to life.",
  ctaTitle = "YOUR PERFECT CELEBRATION IS WAITING.",
  ctaSubtitle = "Let's start planning the event of your dreams.",
  buttonText = "BOOK YOUR VENUE TODAY!",
  buttonLink = "/contact"
}) => {
  return (
    <div className={`py-24 bg-[#F8F7F5] ${className}`}>
      <div className="max-w-4xl mx-auto px-8 text-center">
        
        {/* Main Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <h1 className="text-6xl md:text-7xl font-light text-black tracking-wide mb-4 font-bricolage">
            {mainTitle}
          </h1>
          <h2 className="text-6xl md:text-7xl font-light text-black tracking-wide mb-6 font-bricolage">
            {subtitle}
          </h2>
          <h3 className="text-3xl md:text-4xl font-bold text-black uppercase tracking-wider">
            {description}
          </h3>
        </motion.div>

        {/* Bold Introductory Paragraph */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <p className="text-xl md:text-2xl font-bold text-black leading-relaxed max-w-4xl mx-auto">
            {boldIntro}
          </p>
        </motion.div>

        {/* Body Paragraph */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <p className="text-lg md:text-xl text-gray-700 leading-relaxed max-w-4xl mx-auto">
            {bodyText}
          </p>
        </motion.div>

        {/* Owner/Team Line */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <p className="text-lg md:text-xl text-gray-700 leading-relaxed max-w-4xl mx-auto">
            {ownerLine}
          </p>
        </motion.div>

        {/* Call to Action Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
          viewport={{ once: true }}
          className="space-y-6"
        >
          <div>
            <h4 className="text-2xl md:text-3xl font-bold text-black uppercase tracking-wider mb-2">
              {ctaTitle}
            </h4>
            <p className="text-2xl md:text-3xl font-bold text-black">
              {ctaSubtitle}
            </p>
          </div>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7, ease: "easeOut" }}
            viewport={{ once: true }}
            className="pt-4"
          >
            <Link href={buttonLink}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group inline-flex items-center bg-black text-white px-12 py-4 text-lg font-bold uppercase tracking-wider transition-all duration-300 hover:bg-gray-800 shadow-lg hover:shadow-xl"
              >
                {buttonText}
                <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform duration-300" />
              </motion.button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};
