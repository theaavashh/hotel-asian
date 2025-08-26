import type { GalleryImage, GalleryLayout } from '../types';
import { GALLERY_CONFIG } from '../types';
import { GalleryImageItem } from './GalleryImageItem';

interface GalleryGridProps {
  images: GalleryImage[];
  onImageClick: (index: number) => void;
}

export const GalleryGrid: React.FC<GalleryGridProps> = ({ images, onImageClick }) => {
  const getLayoutForIndex = (index: number): GalleryLayout => {
    // Use mathematical pattern: every 3rd image (0, 3, 6, 9, 12...) gets full row
    if (index % 3 === 0) {
      return GALLERY_CONFIG.LAYOUTS.FULL_ROW!;
    }
    
    // Every 3rd + 1 image (1, 4, 7, 10, 13...) gets left half
    if (index % 3 === 1) {
      return GALLERY_CONFIG.LAYOUTS.LEFT_HALF!;
    }
    
    // Every 3rd + 2 image (2, 5, 8, 11, 14...) gets right half
    if (index % 3 === 2) {
      return GALLERY_CONFIG.LAYOUTS.RIGHT_HALF!;
    }
    
    // Fallback (should never reach here)
    return GALLERY_CONFIG.LAYOUTS.FULL_ROW!;
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-12 gap-3">
        {images.map((image, index) => {
          const layout = getLayoutForIndex(index);
          
          return (
            <GalleryImageItem
              key={image.id}
              image={image}
              layout={layout}
              index={index}
              onImageClick={onImageClick}
            />
          );
        })}
      </div>
    </div>
  );
};
