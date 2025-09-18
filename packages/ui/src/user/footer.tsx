import React from 'react';
import { Facebook, FacebookIcon, Instagram, MapPin, Phone, Mail } from 'lucide-react';

interface FooterProps {
  backgroundImage?: string;
}

interface QuickLink {
  label: string;
  href: string;
}

interface ContactInfo {
  icon?: React.ReactNode;
  text: string;
  href?: string;
}

const quickLinks: QuickLink[] = [
  { label: 'Rooms', href: '/rooms' },
  { label: 'Mystic Diaries', href: '/blogs' },
  { label: 'Services', href: '#' },
  { label: 'Payment', href: '#' },
];

const contactInfo: ContactInfo[] = [
  {
    icon: <MapPin className="w-5 h-5 text-black" />,
    text: 'Baluwapati, Nagarkot',
  },
  {
    icon: <Phone className="w-5 h-5 text-black" />,
    text: '+977-15913205, +977-15913206',
  },
  {
    icon: <Mail className="w-5 h-5 text-black" />,
    text: 'info@hotelmysticmountain.com',
  },
  {
    text: '/WhatsApp: 9851277701',
  },
];

const socialLinks = [
  {
    icon: <Facebook className="w-7 h-7 text-black" />,
    href: '#',
  },
  {
    icon: <Instagram className="w-7 h-7 text-black" />,
    href: '#',
  },
];

const hotelInfo = {
  name: 'HOTEL ASIAN',
  description: 'Hotel Asian in Rukum, Karnali offers tranquil surroundings amidst lush greenery, blending modern luxury with healing nature. Guests enjoy top amenities and can explore nature through hikes and adventures.',
  location: 'Rukum, Karnali',
};

export const Footer = ({ backgroundImage }: FooterProps) => {
  return (
    <footer className="bg-gray-100 text-gray-800 relative">
      {/* Background image overlay */}
      {backgroundImage && (
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat z-0" style={{ backgroundImage: `url(${backgroundImage})` }}>
          <div className="absolute inset-0 bg-gray-100/80"></div>
        </div>
      )}
      
      {/* Main footer content */}
      <div className="relative z-10">
        {/* Primary content area */}
        <div className="container mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            
            {/* Column 1 - Hotel Information */}
            <div className="space-y-6 lg:mr-16">
              <div className="flex items-center space-x-2">
                <div className="text-black px-3 py-1 rounded font-bold text-xl">
                  Logo
                </div>
                <div className="text-3xl font-semibold text-gray-700">
                  {hotelInfo.name}
                </div>
              </div>
              
              <p className="text-black text-lg lg:text-xl leading-relaxed text-justify">
                {hotelInfo.description}
              </p>
              
              <div className="flex space-x-4">
                {socialLinks.map((social, index) => (
                  <a key={index} href={social.href} className="hover:opacity-80 transition-opacity">
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Column 2 - Quick Links */}
            <div className="space-y-6 lg:mx-8">
              <h3 className="text-2xl font-bold">Quick Links</h3>
              <ul className="space-y-2">
                {quickLinks.map((link, index) => (
                  <li key={index}>
                    <a 
                      href={link.href} 
                      className="text-black hover:text-gray-800 transition-colors text-lg"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3 - Reach Out */}
            <div className="space-y-6 lg:ml-16">
              <h3 className="text-2xl font-semibold text-black">Reach Out</h3>
              <div className="space-y-3">
                {contactInfo.map((contact, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    {contact.icon && contact.icon}
                    {contact.href ? (
                      <a 
                        href={contact.href} 
                        className="text-black text-xl hover:text-gray-700 transition-colors"
                      >
                        {contact.text}
                      </a>
                    ) : (
                      <span className="text-black text-xl">{contact.text}</span>
                    )}
                  </div>
                ))}
                <a 
                  href="#" 
                  className="text-black hover:text-gray-700 underline transition-colors text-xl block mt-4"
                >
                  Get Directions
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright bar */}
        <div className="bg-gray-200 border-t border-gray-300">
          <div className="container mx-auto px-6 py-4">
            <div className="flex flex-col space-y-3 md:space-y-0 md:flex-row md:justify-between md:items-center text-base text-gray-600 text-center md:text-left">
              <div>© 2025 <span className="font-bricolage">Hotel Asian</span>. All Rights Reserved.</div>
              <div className="flex flex-col space-y-2 md:space-y-0 md:flex-row md:items-center md:space-x-4">
                <div className="flex items-center justify-center md:justify-start space-x-4">
                  <a href="#" className="hover:text-gray-800 transition-colors">Terms & Conditions</a>
                  <span>|</span>
                  <a href="#" className="hover:text-gray-800 transition-colors">Privacy Policy</a>
                  <span className="md:hidden">|</span>
                </div>
                <span>Site By: M.A.P Tech Pvt. Ltd.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};