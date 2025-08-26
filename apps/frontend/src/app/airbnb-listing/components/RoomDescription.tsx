'use client';

import { useState } from 'react';

export const RoomDescription = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="border-b border-gray-200 pb-8">
      {/* Translation Notice */}
      <div className="bg-gray-100 rounded-lg p-3 mb-6">
        <span className="text-sm text-gray-600">
          Some info has been automatically translated.{' '}
          <span className="underline cursor-pointer font-medium">Show original</span>
        </span>
      </div>

      {/* Room Title */}
      <h2 className="text-2xl font-bold text-gray-900 mb-4">
        Modern Private Room for 2 People.
      </h2>

      {/* Location Description */}
      <p className="text-gray-700 mb-4 leading-relaxed">
        The location is very convenient and very center of Downtown, near MRT/BTS and just one station from Terminal 21 and Emquartier, at Queen Sirikit Convention Centre Station.
      </p>

      {/* Facilities Description */}
      <p className="text-gray-700 mb-4 leading-relaxed">
        Full access facilities, Sky Pool, Gym & Sauna on 33rd floor only for residents only. Opens daily from 8am to 8pm
      </p>

      {/* Show More/Show Less */}
      {isExpanded && (
        <div className="text-gray-700 leading-relaxed">
          <p className="mb-4">
            Experience the perfect blend of comfort and convenience in this beautifully appointed room. 
            Located in the heart of Downtown Bangkok, this space offers easy access to local attractions, 
            shopping, and dining while providing a peaceful retreat for your stay.
          </p>
          <p className="mb-4">
            The room features modern amenities including high-speed WiFi, air conditioning, and a private bathroom. 
            Guests have access to the building's premium facilities including the stunning Sky Pool with panoramic city views, 
            a fully equipped gym, and a relaxing sauna - all exclusive to residents and guests.
          </p>
          <p>
            Perfect for both business travelers and tourists looking to explore the vibrant city of Bangkok.
          </p>
        </div>
      )}

      {/* Show More/Less Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="mt-4 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors duration-200"
      >
        {isExpanded ? 'Show less' : 'Show more'}
      </button>
    </div>
  );
};
