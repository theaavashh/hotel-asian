'use client';

import { HeroSection, Banner, AboutUs, RoomSelectionWrapper, SpecialOffers, Footer } from "@repo/ui";
import { AvailabilityChecker } from "@repo/ui";
import { apiService } from "../services/api";
import { useRouter } from "next/navigation";
import { Car, Utensils, Building2, MapPin, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import FAQ from "@repo/ui/user/FAQ";
import LandingPage from "../components/LandingPage";
import SimpleMap from "../components/SimpleMap";
import { HotelShowcase } from "../components/HotelShowcase";
import { motion } from "framer-motion";

export default function Home() {
  const router = useRouter();
  
  const banners: Banner[] = [
    {
      id: '1',
      title: 'HOTEL ASIAN',
      subtitle: 'Experience luxury, comfort, and unforgettable moments at our world-class resort',
      images: [
        { id: '1', image: '/img-1.jpg' },
        { id: '2', image: '/img-2.jpg' },
        { id: '3', image: '/img-3.jpg' }
      ]
    
    }
  ];

  return (
    <LandingPage>
      <HeroSection banners={banners} />
      <AvailabilityChecker />   
      <HotelShowcase />
      
      <RoomSelectionWrapper 
        apiService={apiService}
        onRoomSelect={(category) => {
          
          router.push(`/rooms/${category.id}`);
        }}
      />
      
      {/* Our Services Section */}
      <section className="py-20 bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-0.5 bg-black"></div>
              <h2 className="text-4xl md:text-5xl font-bold text-black mx-6 junicode">
                Our Services
              </h2>
              <div className="w-16 h-0.5 bg-black"></div>
            </div>
            <p className="text-xl text-blackmax-w-3xl mx-auto font-light">
              EXPERIENCE GRACIOUS AND QUALITY HOSPITALITY FROM OUR FRIENDLY STAFF
            </p>
          </div>
          
          {/* Services Grid */}
          <div className="grid md:grid-cols-3 gap-8">
            {/* Paid Parking */}
            <div className="bg-white rounded-lg shadow-lg p-8 text-center hover:shadow-xl transition-shadow duration-300">
              <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                <Car className="w-10 h-10 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-black mb-4 junicode">Paid Parking</h3>
              <p className="text-gray-600 leading-relaxed">
                Secure paid parking is available at the premises for your convenience.
              </p>
            </div>
            
            {/* Restaurant */}
            <div className="bg-white rounded-lg shadow-lg p-8 text-center hover:shadow-xl transition-shadow duration-300">
              <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                <Utensils className="w-10 h-10 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-black mb-4 junicode">Restaurant</h3>
              <p className="text-gray-600 leading-relaxed">
                We are proud to present our speciality restaurants.
              </p>
            </div>
            
            {/* Meeting Hall */}
            <div className="bg-white rounded-lg shadow-lg p-8 text-center hover:shadow-xl transition-shadow duration-300">
              <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                <Building2 className="w-10 h-10 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-black mb-4 junicode">Meeting Hall</h3>
              <p className="text-gray-600 leading-relaxed">
                Professional meeting and conference facilities for your business needs.
              </p>
            </div>
          </div>
        </div>
      </section>

      <SpecialOffers />

      {/* Map Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-0.5 bg-black"></div>
              <div className="w-12 h-12 mx-4 flex items-center justify-center bg-red-500 rounded-full">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-black mx-6 junicode">
                Find Us
              </h2>
              <div className="w-16 h-0.5 bg-black"></div>
            </div>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto font-light">
              Located in the heart of Kathmandu, <span className="font-bricolage">Hotel Asian</span> offers easy access to major attractions and business districts
            </p>
          </div>
          
          {/* City Name Display */}
          <div className="text-center mb-8">
            <h3 className="text-6xl md:text-8xl font-bold text-gray-800 junicode">
              KATHMANDU
            </h3>
            <p className="text-2xl text-gray-600 mt-2">Nepal</p>
          </div>
          
          {/* Map */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <SimpleMap height="1000px" />
          </div>
        </div>
      </section>

      <FAQ/>

      <Footer backgroundImage='/footer-bg.png'/>
    </LandingPage>
  );
}
