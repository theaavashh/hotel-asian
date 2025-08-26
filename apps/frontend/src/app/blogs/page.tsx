'use client';

import React from 'react';
import Link from 'next/link';

export default function BlogsPage() {
  const experiences = [
    {
      id: 1,
      title: "Tea at the Restoration Workshop",
      description: "Join Vijay for tea at the restoration workshop — the very heart of The Karnali's. Here, the intricate wooden beams and architectural details are carefully restored by skilled artisans.",
      image: "/img-1.jpg",
      link: "/blogs/tea-restoration-workshop"
    },
    {
      id: 2,
      title: "Arati at unexplored temple",
      description: "Experience a short walk to a serene 150-year-old temple, where intricate carvings and a sacred Aarti ceremony create a deeply spiritual experience.",
      image: "/img-2.jpg",
      link: "/blogs/arati-temple"
    },
    {
      id: 3,
      title: "Concert at courtyard",
      description: "Renowned for crafting unique themed dinners and evocative experiences, The Karnali's offers an unparalleled journey into the heart of Nepalese culture.",
      image: "/img-3.jpg",
      link: "/blogs/concert-courtyard"
    }
  ];

  return (
    <div className="min-h-screen ">
      {/* Breadcrumbs */}
      <div className="">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex" aria-label="Breadcrumb">
            <ol className="flex items-center space-x-4">
              <li>
                <Link href="/" className="text-gray-500 hover:text-gray-700 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <div className="flex items-center">
                  <svg className="flex-shrink-0 h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="ml-4 text-gray-900 font-medium">The Karnali's Experiences</span>
                </div>
              </li>
            </ol>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight junicode">
            Discover the Spirit of Karnali
          </h1>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
            Our experiences offer a gateway to Karnali's hidden secrets.
          </p>
        </div>

        {/* Experiences Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {experiences.map((experience) => (
            <div key={experience.id} className="overflow-hidden hover:shadow-xl transition-shadow duration-300">
              {/* Image */}
              <div className="aspect-w-16 aspect-h-9">
                <img
                  src={experience.image}
                  alt={experience.title}
                  className="w-full h-64 object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://via.placeholder.com/400x300/f3f4f6/6b7280?text=Experience+Image';
                  }}
                />
              </div>
              
              {/* Content */}
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {experience.title}
                </h3>
                <p className="text-gray-600 mb-4 leading-relaxed">
                  {experience.description.length > 100 
                    ? `${experience.description.substring(0, 100)}...` 
                    : experience.description
                  }
                </p>
                <Link
                  href={experience.link}
                  className="inline-flex items-center text-purple-600 hover:text-purple-800 font-medium transition-colors group"
                >
                  Read more 
                  <svg 
                    className="ml-1 w-4 h-4 transform group-hover:translate-x-1 transition-transform" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Ready to Experience Nepal's Magic?
            </h2>
            <p className="text-gray-600 mb-6">
              Book your stay and immerse yourself in the authentic culture and traditions of Nepal.
            </p>
            <Link
              href="/rooms"
              className="inline-flex items-center px-8 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors shadow-lg hover:shadow-xl"
            >
              Explore Our Rooms
              <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
