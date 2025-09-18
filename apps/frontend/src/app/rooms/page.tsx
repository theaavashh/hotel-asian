'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiService } from '../../services/api';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface RoomCategoryImage {
  id: string;
  url: string;
  order: number;
  createdAt: string;
}

interface RoomCategory {
  id: string;
  title: string;
  description: string;
  shortDescription?: string;
  numberOfBeds: number;
  bedType: string[];
  squareFeet: number;
  maxOccupancy: number;
  basePrice: number;
  currency: string;
  roomFeatures: string[];
  images: RoomCategoryImage[];
  isActive: boolean;
  isPublished: boolean;
  featured: boolean;
  popular: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function RoomsPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<RoomCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Sample room data for demonstration
  const sampleRooms: RoomCategory[] = [
    {
      id: '1',
      title: 'Superior Deluxe Room',
      description: 'The Superior Deluxe Room features a spacious balcony with breathtaking mountain views, perfect for relaxing outdoors or sunbathing. Designed for extended stays, the room offers air conditioning, a comfortable seating area, and modern conveniences, including a flat-screen cable TV, minibar, telephone, and a safety deposit box. Guests can also enjoy tea and coffee-making facilities for added comfort. The en-suite bathroom is equipped with premium shower amenities, ensuring a refreshing and luxurious stay.',
      shortDescription: 'Spacious room with mountain views and modern amenities',
      numberOfBeds: 1,
      bedType: ['King Bed'],
      squareFeet: 350,
      maxOccupancy: 2,
      basePrice: 8500,
      currency: 'NPR',
      roomFeatures: ['Air Conditioning', 'Flat-screen TV', 'Minibar', 'Safety Deposit Box', 'Tea/Coffee Maker', 'Mountain View', 'Balcony'],
      images: [
        { id: '1', url: '/img-1.jpg', order: 1, createdAt: '2024-01-01' },
        { id: '2', url: '/img-2.jpg', order: 2, createdAt: '2024-01-01' }
      ],
      isActive: true,
      isPublished: true,
      featured: true,
      popular: true,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    },
    {
      id: '2',
      title: 'Executive Suite',
      description: 'The Executive Suite offers the ultimate in luxury and comfort with separate living and sleeping areas. This premium accommodation features elegant furnishings, a private balcony overlooking the city, and exclusive amenities including a Jacuzzi, premium bedding, and personalized concierge service. Perfect for business travelers and special occasions.',
      shortDescription: 'Luxury suite with separate living areas and premium amenities',
      numberOfBeds: 1,
      bedType: ['King Bed'],
      squareFeet: 650,
      maxOccupancy: 4,
      basePrice: 15000,
      currency: 'NPR',
      roomFeatures: ['Separate Living Area', 'Jacuzzi', 'Premium Bedding', 'City View', 'Private Balcony', 'Concierge Service', 'Mini Bar'],
      images: [
        { id: '3', url: '/img-3.jpg', order: 1, createdAt: '2024-01-01' },
        { id: '4', url: '/img-4.jpg', order: 2, createdAt: '2024-01-01' }
      ],
      isActive: true,
      isPublished: true,
      featured: true,
      popular: false,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    },
    {
      id: '3',
      title: 'Standard Room',
      description: 'Our Standard Room provides comfortable accommodation with all essential amenities for a pleasant stay. Features include air conditioning, flat-screen TV, comfortable bedding, and a modern bathroom. Perfect for budget-conscious travelers who don\'t want to compromise on comfort.',
      shortDescription: 'Comfortable accommodation with essential amenities',
      numberOfBeds: 1,
      bedType: ['Queen Bed'],
      squareFeet: 250,
      maxOccupancy: 2,
      basePrice: 5500,
      currency: 'NPR',
      roomFeatures: ['Air Conditioning', 'Flat-screen TV', 'Comfortable Bedding', 'Modern Bathroom', 'WiFi'],
      images: [
        { id: '5', url: '/img-5.jpg', order: 1, createdAt: '2024-01-01' }
      ],
      isActive: true,
      isPublished: true,
      featured: false,
      popular: true,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    }
  ];

  const heroImages = [
    '/img-1.jpg',
    '/img-2.jpg',
    '/img-3.jpg'
  ];

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoading(true);
        // Try to fetch from API first
        const response = await apiService.getRoomCategories();
        if (response.success && response.data.length > 0) {
          setRooms(response.data);
        } else {
          // Fallback to sample data
          setRooms(sampleRooms);
        }
      } catch (err) {
        console.error('Error fetching rooms:', err);
        // Use sample data as fallback
        setRooms(sampleRooms);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + heroImages.length) % heroImages.length);
  };

  const handleRoomClick = (room: RoomCategory) => {
    router.push(`/rooms/${room.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading rooms...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative h-[60vh] overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000"
          style={{ backgroundImage: `url(${heroImages[currentImageIndex]})` }}
        />
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-40" />
        
        {/* Navigation Arrow - Left */}
        <button
          onClick={prevImage}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 p-2 rounded-full bg-white bg-opacity-20 hover:bg-opacity-30 transition-all duration-200"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        
        {/* Navigation Arrow - Right */}
        <button
          onClick={nextImage}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 p-2 rounded-full bg-white bg-opacity-20 hover:bg-opacity-30 transition-all duration-200"
        >
          <ChevronRight className="w-6 h-6 text-white" />
        </button>
        
        {/* Content */}
        <div className="relative z-10 h-full flex flex-col justify-center items-center text-center text-white">
          <h1 className="text-5xl md:text-7xl font-bold mb-4 junicode">
            Rooms
          </h1>
          <div className="flex items-center text-lg md:text-xl">
            <span className="text-gray-300">Home</span>
            <span className="mx-2">/</span>
            <span className="text-white">Rooms</span>
          </div>
        </div>
      </div>

      {/* Rooms Content Section */}
      <div className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {rooms.map((room, index) => (
            <div key={room.id} className="mb-16 last:mb-0">
              {/* Room Title */}
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 junicode">
                {room.title}
              </h2>
              
              {/* Golden Line */}
              <div className="w-16 h-1 bg-yellow-500 mb-6"></div>
              
              {/* Room Description */}
              <p className="text-gray-700 leading-relaxed mb-8 text-lg max-w-4xl">
                {room.description}
              </p>
              
              {/* View More Button */}
              <button
                onClick={() => handleRoomClick(room)}
                className="bg-gray-800 hover:bg-gray-900 text-white px-8 py-3 rounded-lg transition-colors duration-200 font-medium"
              >
                VIEW MORE
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

