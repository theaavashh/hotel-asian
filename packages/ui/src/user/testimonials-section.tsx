'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface Testimonial {
  id: string;
  headline: string;
  content: string;
  author: string;
}

export interface TestimonialsSectionProps {
  className?: string;
  title?: string;
  subtitle?: string;
  testimonials?: Testimonial[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

const defaultTestimonials: Testimonial[] = [
  {
    id: '1',
    headline: 'Could Not Have Asked For Better!',
    content: 'I was suspicious of the glowing reviews, but after our wedding, I know why. The venue and team were fantastic—easy to work with, welcoming, and truly dedicated. They and our vendors worked seamlessly together. Don\'t let the modest house out front fool you—the event grounds are expansive and beautifully maintained. Having a covered backup plan was reassuring. Thank you for a perfect day!',
    author: '— Cole B.'
  },
  {
    id: '2',
    headline: 'Absolutely Perfect Experience!',
    content: 'Hotel Asian exceeded all our expectations for our special event. The staff was incredibly professional and went above and beyond to make our day memorable. The venue is stunning and the attention to detail was remarkable. We couldn\'t have asked for a better place to celebrate our milestone.',
    author: '— Sarah M.'
  },
  {
    id: '3',
    headline: 'Dream Wedding Venue!',
    content: 'From the moment we visited Hotel Asian, we knew it was the perfect place for our wedding. The team made everything so easy and stress-free. The grounds are absolutely beautiful and the service was impeccable. Our guests are still talking about how wonderful everything was!',
    author: '— Michael & Lisa'
  },
  {
    id: '4',
    headline: 'Exceptional Service!',
    content: 'The team at Hotel Asian made our corporate event a huge success. Professional, organized, and incredibly accommodating. The venue is perfect for both intimate gatherings and larger celebrations. Highly recommend for any special occasion.',
    author: '— Jennifer K.'
  },
  {
    id: '5',
    headline: 'Unforgettable Celebration!',
    content: 'We hosted our anniversary celebration at Hotel Asian and it was absolutely perfect. The staff treated us like family and ensured every detail was taken care of. The venue is beautiful and the atmosphere is magical. Thank you for making our special day so memorable!',
    author: '— David & Maria'
  }
];

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  className,
  title = "Your Perfect Day Starts Here!",
  subtitle = "See what others are saying...",
  testimonials = defaultTestimonials,
  autoPlay = true,
  autoPlayInterval = 5000
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const goToTestimonial = (index: number) => {
    setCurrentIndex(index);
  };

  // Auto-play functionality
  useEffect(() => {
    if (!autoPlay || isHovered) return;

    const interval = setInterval(nextTestimonial, autoPlayInterval);
    return () => clearInterval(interval);
  }, [autoPlay, autoPlayInterval, isHovered]);

  const currentTestimonial = testimonials[currentIndex];

  return (
    <div className={`py-24 bg-[#F8F7F5] ${className}`}>
      <div className="max-w-6xl mx-auto px-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {title}
          </h2>
          <p className="text-xl md:text-2xl text-gray-700 italic">
            {subtitle}
          </p>
        </motion.div>

        {/* Testimonials Carousel */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          viewport={{ once: true }}
          className="relative"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Navigation Buttons */}
          <button
            onClick={prevTestimonial}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 w-12 h-12 bg-white border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors shadow-lg z-10"
            aria-label="Previous testimonial"
          >
            <ChevronLeft className="w-6 h-6 text-gray-700" />
          </button>

          <button
            onClick={nextTestimonial}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 w-12 h-12 bg-white border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors shadow-lg z-10"
            aria-label="Next testimonial"
          >
            <ChevronRight className="w-6 h-6 text-gray-700" />
          </button>

          {/* Testimonial Content */}
          <div className="mx-16">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTestimonial.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="bg-white rounded-2xl p-8 md:p-12 shadow-lg"
              >
                {/* Testimonial Headline */}
                <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6 text-center">
                  "{currentTestimonial.headline}"
                </h3>

                {/* Testimonial Content */}
                <p className="text-lg md:text-xl text-gray-700 leading-relaxed text-justify mb-8">
                  {currentTestimonial.content}
                </p>

                {/* Author */}
                <div className="text-right">
                  <p className="text-lg font-medium text-gray-900">
                    {currentTestimonial.author}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Pagination Dots */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
          viewport={{ once: true }}
          className="flex justify-center space-x-3 mt-12"
        >
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => goToTestimonial(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? 'bg-blue-600 scale-125'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
};
