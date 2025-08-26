import React, { useState } from 'react';

export interface SpecialOffersProps {
  className?: string;
  conferenceImage?: string;
  restaurantImage?: string;
}

export const SpecialOffers: React.FC<SpecialOffersProps> = ({ 
  className,
  conferenceImage = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop",
  restaurantImage = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop"
}) => {
  const [showBookingPopup, setShowBookingPopup] = useState(true);

  return (
    <section className={`bg-white py-20 px-4 sm:px-6 lg:px-8 relative ${className}`}>
      <div className="max-w-7xl mx-auto">
        {/* Meetings & Events Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
          {/* Left: Text Content */}
          <div className="flex flex-col justify-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 junicode">
              Meetings & Events
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed mb-6 text-justify">
              Hotel Asian is ideal for both pleasure and work. We have two well-designed and equipped conference halls that can accommodate various types of meetings, conferences, and events. Our professional staff ensures every event is executed flawlessly.
            </p>
           
          </div>

          {/* Right: Conference Room Image */}
          <div className="relative">
            <div className="aspect-[4/3] rounded-sm overflow-hidden shadow-2xl">
              <img
                src={conferenceImage}
                alt="Conference Room - Traditional Nepali meeting setup with red tablecloths and Dhaka Topi caps"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Decorative elements overlay */}
            <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium">
              Conference Hall
            </div>
          </div>
        </div>

        {/* Restaurant Experience Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left: Restaurant Image */}
          <div className="relative order-2 lg:order-1">
            <div className="aspect-[4/3] rounded-sm overflow-hidden shadow-2xl">
              <img
                src={restaurantImage}
                alt="Restaurant Experience"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Decorative elements overlay */}
            <div className="absolute top-4 left-4 bg-amber-600 text-white px-3 py-1 rounded-full text-sm font-medium">
              Outdoor Dining
            </div>
          </div>

          {/* Right: Text Content */}
          <div className="flex flex-col justify-center order-1 lg:order-2">
            <h2 className="text-4xl md:text-5xl font-bold  mb-6 junicode lg:text-left text-right">
              Restaurant Experience
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed mb-6 text-justify">
              Our restaurant offers a seating capacity of 100 guests with an open terrace area that provides stunning views. We serve a variety of cuisines including Chinese, Indian, Nepali, and Thai dishes, prepared by our expert chefs using fresh, local ingredients.
            </p>
            
          </div>
        </div>
      </div>

      {/* Booking Popup */}
      {showBookingPopup && (
        <div className="fixed bottom-8 left-8 z-50 max-w-sm">
          <div className="bg-white rounded-lg shadow-2xl border border-gray-200 p-6 relative">
            {/* Close Button */}
            <button
              onClick={() => setShowBookingPopup(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

          </div>
        </div>
      )}
    </section>

         
  );
};
