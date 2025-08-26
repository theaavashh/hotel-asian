import { useEffect, useCallback } from 'react';
import { GalleryImage } from '../types';
import { useGalleryImages } from '../hooks/useGalleryImages';

interface ImageLightboxProps {
  isOpen: boolean;
  currentImageIndex: number;
  images: GalleryImage[];
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  isOpen,
  currentImageIndex,
  images,
  onClose,
  onNavigate
}) => {
  const { getImageUrl } = useGalleryImages();
  const currentImage = images[currentImageIndex];

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    switch (event.key) {
      case 'Escape':
        onClose();
        break;
      case 'ArrowLeft':
        onNavigate('prev');
        break;
      case 'ArrowRight':
        onNavigate('next');
        break;
    }
  }, [onClose, onNavigate]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen || !currentImage) return null;

  const canGoPrev = currentImageIndex > 0;
  const canGoNext = currentImageIndex < images.length - 1;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-95 z-50 flex items-center justify-center">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-6 text-white">
        <button
          onClick={onClose}
          className="text-white hover:text-gray-300 transition-colors text-lg font-medium"
        >
          ✕ Close
        </button>
        
        <div className="text-white text-lg">
          {currentImageIndex + 1} / {images.length}
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="text-white hover:text-gray-300 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
            </svg>
          </button>
          <button className="text-white hover:text-gray-300 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Image */}
      <div className="relative max-w-7xl max-h-full p-20">
        <img
          src={getImageUrl(currentImage)}
          alt={currentImage.originalName}
          className="max-w-full max-h-full object-contain"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
        />
      </div>

      {/* Navigation Arrows */}
      {canGoPrev && (
        <button
          onClick={() => onNavigate('prev')}
          className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-3 transition-all duration-200"
        >
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}

      {canGoNext && (
        <button
          onClick={() => onNavigate('next')}
          className="absolute right-6 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-3 transition-all duration-200"
        >
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}

      {/* Image Info */}
      <div className="absolute bottom-6 left-6 right-6 text-white">
        <h3 className="text-xl font-semibold mb-2">{currentImage.originalName}</h3>
        <p className="text-gray-300 text-sm">
          {new Date(currentImage.uploadedAt).toLocaleDateString()} • 
          {(currentImage.size / 1024 / 1024).toFixed(1)} MB
        </p>
      </div>
    </div>
  );
};
