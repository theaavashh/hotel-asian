'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface AboutUsData {
  title: string;
  content: string;
  isActive: boolean;
}

export default function AboutPage() {
  const [aboutUsData, setAboutUsData] = useState<AboutUsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAboutUsData();
  }, []);

  const fetchAboutUsData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/about-us');
      
      if (response.ok) {
        const result = await response.json();
        setAboutUsData(result.data);
      } else {
        setError('Failed to load about us content');
      }
    } catch (error) {
      setError('An error occurred while loading content');
      console.error('Error fetching about us data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={fetchAboutUsData}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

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
          
          {/* Left Column - Dynamic Content from Admin */}
          <div className="space-y-8 junicode">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-6">
                {aboutUsData?.title || <span className="font-bricolage">About Hotel Asian</span>}
              </h1>
              
              <div className="space-y-8 text-lg leading-relaxed text-justify">
                {aboutUsData?.content ? (
                  <div 
                    className="prose prose-lg max-w-none space-y-6 text-2xl"
                    dangerouslySetInnerHTML={{ __html: aboutUsData.content }}
                  />
                ) : (
                  <div className="space-y-8 text-2xl leading-relaxed">
                    <p>
                      Established in 2025, <span className="font-bricolage">Hotel Asian</span> has been a beacon of hospitality excellence, 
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
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Hotel Image and History */}
          <div className="space-y-8">
            {/* Main Hotel Image */}
            <div className="relative">
              <img
                src="/img-1.jpg"
                alt="Hotel Asian"
                className="w-full h-96 object-cover rounded-lg shadow-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://via.placeholder.com/600x400/f3f4f6/6b7280?text=Hotel+Country+Villa';
                }}
              />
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
                alt="Hotel exterior"
                className="w-full h-32 object-cover rounded-lg shadow-md"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://via.placeholder.com/300x200/e5e7eb/6b7280?text=Hotel+Exterior';
                }}
              />
            </div>
          </div>
        </div>

        {/* Call to Action Section */}
        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-12 text-white">
            <h2 className="text-3xl font-bold mb-4 junicode">Experience the Magic of <span className="font-bricolage">Hotel Asian</span></h2>
            <p className="text-xl mb-8 opacity-90">
              Book your stay today and discover the perfect blend of luxury, comfort, and authentic Nepalese hospitality.
            </p>
            <div className="flex flex-row gap-4 justify-center">
              <Link 
                href="/rooms"
                className="px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                View Rooms
              </Link>
              <Link 
                href="/blogs"
                className="px-8 py-3 border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
              >
                Read Stories
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
