'use client';

import React, { useEffect, useRef } from 'react';

interface SimpleMapProps {
  className?: string;
  height?: string;
}

const SimpleMap = ({ 
  className = "", 
  height = "1000px" 
}: SimpleMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadLeaflet = async () => {
      if (typeof window === 'undefined' || !mapRef.current) return;

      // Load Leaflet CSS
      const cssLink = document.createElement('link');
      cssLink.rel = 'stylesheet';
      cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      cssLink.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
      cssLink.crossOrigin = '';
      document.head.appendChild(cssLink);

      // Load Leaflet JS
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
      script.crossOrigin = '';
      
      script.onload = () => {
        if (mapRef.current && (window as any).L) {
          const L = (window as any).L;
          
          // Fix default marker icons
          delete (L.Icon.Default.prototype as any)._getIconUrl;
          L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
          });
          
          // Create map
          const map = L.map(mapRef.current, {
            center: [28.6, 81.6], // Karnali Province coordinates
            zoom: 16,
            zoomControl: true,
            scrollWheelZoom: true,
            doubleClickZoom: true,
            boxZoom: true,
            keyboard: true,
            dragging: true,
            touchZoom: true
          });

          // Add tile layer
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          }).addTo(map);

          // Add marker
          const marker = L.marker([28.6, 81.6]).addTo(map);
          marker.bindPopup(`
            <div style="text-align: center; padding: 10px; min-width: 200px;">
              <h3 style="font-weight: bold; font-size: 24px; color: #2563eb; margin: 0 0 8px 0; font-family: var(--font-bricolage-grotesque), sans-serif;">Hotel Asian</h3>
              <p style="font-size: 18px; color: #6b7280; margin: 4px 0;">Your premium destination in Karnali</p>
              <p style="font-size: 16px; color: #9ca3af; margin: 8px 0;">📍 Karnali Province, Nepal</p>
            </div>
          `);
        }
      };

      document.head.appendChild(script);
    };

    loadLeaflet();
  }, []);

  return (
    <div className={`w-full rounded-lg overflow-hidden shadow-lg ${className}`} style={{ height }}>
      <div 
        ref={mapRef}
        className="w-full h-full"
        style={{ height }}
      />
      <div className="mt-4 text-center">
        <h3 className="text-2xl font-bold text-blue-600 mb-2 font-bricolage">Hotel Asian</h3>
        <p className="text-lg text-gray-600 mb-1">Your premium destination in Karnali</p>
        <p className="text-base text-gray-500">📍 Karnali Province, Nepal</p>
      </div>
    </div>
  );
};

export default SimpleMap;