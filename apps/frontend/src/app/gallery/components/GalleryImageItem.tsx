import { useState } from 'react';
import { GalleryImage, GalleryLayout } from '../types';
import { useGalleryImages } from '../hooks/useGalleryImages';

interface GalleryImageItemProps {
  image: GalleryImage;
  layout: GalleryLayout;
  index: number;
  onImageClick: (index: number) => void;
}

export const GalleryImageItem: React.FC<GalleryImageItemProps> = ({ 
  image, 
  layout, 
  index,
  onImageClick
}) => {
  const [imageError, setImageError] = useState(false);
  const { getImageUrl } = useGalleryImages();

  const handleImageError = () => {
    setImageError(true);
  };

  const isSampleImage = image.filename.startsWith('sample');

  return (
    <div
      className={`relative overflow-hidden shadow-lg ${layout.gridClass} ${layout.minHeight} cursor-pointer`}
      onClick={() => onImageClick(index)}
    >
      <div className={`relative overflow-hidden ${layout.aspectClass}`}>
        {isSampleImage ? (
          <SampleImagePlaceholder image={image} />
        ) : imageError ? (
          <FallbackImage image={image} />
        ) : (
          <RealImage 
            image={image} 
            getImageUrl={getImageUrl}
            onError={handleImageError}
          />
        )}
      </div>
    </div>
  );
};

const SampleImagePlaceholder: React.FC<{ image: GalleryImage }> = ({ image }) => (
  <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center">
    <div className="text-center text-white">
      <div className="text-4xl mb-2">📸</div>
      <div className="text-sm font-medium">{image.originalName}</div>
      <div className="text-xs opacity-80">Sample Image</div>
    </div>
  </div>
);

const FallbackImage: React.FC<{ image: GalleryImage }> = ({ image }) => (
  <div className="w-full h-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center">
    <div className="text-center text-white">
      <div className="text-4xl mb-2">🖼️</div>
      <div className="text-sm font-medium">{image.originalName}</div>
      <div className="text-xs opacity-80">Image not available</div>
    </div>
  </div>
);

const RealImage: React.FC<{ 
  image: GalleryImage; 
  getImageUrl: (image: GalleryImage) => string;
  onError: () => void;
}> = ({ image, getImageUrl, onError }) => (
  <img
    src={getImageUrl(image)}
    alt={image.originalName}
    className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
    onError={onError}
  />
);
