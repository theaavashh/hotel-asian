'use client';

import { useState, useEffect } from 'react';
import { useGalleryImages } from './hooks/useGalleryImages';
import { 
  GalleryGrid, 
  GalleryHeader, 
  LoadingSpinner, 
  ErrorDisplay,
  ImageLightbox
} from './components';

export default function GalleryPage() {
  const { images, loading, error } = useGalleryImages();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const handleImageClick = (index: number) => {
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  };

  const handleLightboxClose = () => {
    setLightboxOpen(false);
  };

  const handleNavigate = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1);
    } else if (direction === 'next' && currentImageIndex < images.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorDisplay error={error} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <GalleryHeader imageCount={images.length} />
      <GalleryGrid images={images} onImageClick={handleImageClick} />
      
      <ImageLightbox
        isOpen={lightboxOpen}
        currentImageIndex={currentImageIndex}
        images={images}
        onClose={handleLightboxClose}
        onNavigate={handleNavigate}
      />
    </div>
  );
}

