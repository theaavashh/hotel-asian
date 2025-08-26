'use client';

import React from 'react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Breadcrumbs */}
      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <nav className="flex" aria-label="Breadcrumb">
            <ol className="flex items-center space-x-4">
              <li>
                <Link href="/" className="text-gray-500 hover:text-gray-700">
                  Home
                </Link>
              </li>
              <li>
                <div className="flex items-center">
                  <svg className="flex-shrink-0 h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="ml-4 text-sm font-medium text-gray-500">About Us</span>
                </div>
              </li>
            </ol>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Left Column - Hotel Description */}
          <div className="space-y-8 junicode">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-6">
                Hotel Asian
              </h1>
              
              <div className="space-y-6 text-2xl leading-relaxed">
                <p>
                  Established in 2025, Hotel Asianhas been a beacon of hospitality excellence, 
                  offering guests an unforgettable experience in the heart of Nepal's most scenic landscapes.
                </p>
                
                <p>
                  Our commitment to exceptional service and authentic Nepalese hospitality has made us 
                  a preferred destination for travelers seeking both luxury and cultural immersion. 
                  We take pride in creating memorable experiences that blend modern comfort with 
                  traditional warmth.
                </p>
                
                <p>
                  Nestled on the picturesque Nagarkot hill, our hotel offers breathtaking panoramic views 
                  of the majestic Himalayas, including the iconic Mt. Everest, Langtang, Ganesh Himal, 
                  and Mt. DorjeLakpa. The serene surroundings and crisp mountain air create the perfect 
                  backdrop for relaxation and rejuvenation.
                </p>
                
                <p>
                  Our accommodations feature elegant pinewood paneling, 24-hour hot and cold running water, 
                  private verandahs with stunning mountain vistas, and a beautiful garden lounge where 
                  guests can unwind and soak in the natural beauty that surrounds us.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column - Hotel Image and History */}
          <div className="space-y-8">
            {/* Main Hotel Image */}
            <div className="relative">
              <img
                src="/img-1.jpg"
                alt="Hotel Country Villa"
                className="w-full h-96 object-cover rounded-lg shadow-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://via.placeholder.com/600x400/f3f4f6/6b7280?text=Hotel+Country+Villa';
                }}
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6 rounded-b-lg">
                <h2 className="text-2xl font-bold text-white junicode">HOTEL ASIAN</h2>
              </div>
            </div>

           

            {/* Image Grid */}
            <div className="grid grid-cols-2 gap-4">
              <img
                src="/img-2.jpg"
                alt="Hotel in snowy landscape"
                className="w-full h-32 object-cover rounded-lg shadow-md"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://via.placeholder.com/300x200/e5e7eb/6b7280?text=Snowy+Landscape';
                }}
              />
              <img
                src="/img-3.jpg"
                alt="Hotel building side view"
                className="w-full h-32 object-cover rounded-lg shadow-md"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://via.placeholder.com/300x200/e5e7eb/6b7280?text=Building+View';
                }}
              />
              <img
                src="/img-1.jpg"
                alt="Hotel in winter setting"
                className="w-full h-32 object-cover rounded-lg shadow-md"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://via.placeholder.com/300x200/e5e7eb/6b7280?text=Winter+Setting';
                }}
              />
              <img
                src="/img-2.jpg"
                alt="Hotel on hillside"
                className="w-full h-32 object-cover rounded-lg shadow-md"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://via.placeholder.com/300x200/e5e7eb/6b7280?text=Hillside+View';
                }}
              />
            </div>
          </div>
        </div>

        {/* Call to Action Section */}
        <div className="mt-16 text-center bg-gradient-to-r from-amber-50 to-orange-50 p-12 rounded-2xl">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Experience Our Hospitality
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Discover the perfect blend of luxury, comfort, and authentic Nepalese culture at Hotel Country Villa
          </p>
          <div className="flex  gap-4 justify-center">
            <Link
              href="/rooms"
              className="inline-flex items-center px-8 py-4 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 transition-colors duration-200"
            >
              Book Your Stay
              <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <Link
              href="/gallery"
              className="inline-flex items-center px-8 py-4 border-2 border-amber-600 text-amber-600 font-semibold rounded-lg hover:bg-amber-600 hover:text-white transition-colors duration-200"
            >
              View Gallery
              <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
