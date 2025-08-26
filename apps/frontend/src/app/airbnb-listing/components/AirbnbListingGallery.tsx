interface AirbnbListingGalleryProps {
  onImageClick: (index: number) => void;
  selectedIndex: number;
  isFullScreen?: boolean;
}

export const AirbnbListingGallery = ({ 
  onImageClick, 
  selectedIndex, 
  isFullScreen = false 
}: AirbnbListingGalleryProps) => {
  const images = [
    '/resort-aerial-view.jpg',
    '/resort-aerial-view-2.jpg', 
    '/resort-aerial-view-3.jpg',
    '/resort-aerial-view-4.jpg',
    '/resort-aerial-view-5.jpg'
  ];

  if (isFullScreen) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <img
          src={images[selectedIndex]}
          alt={`Gallery image ${selectedIndex + 1}`}
          className="max-w-full max-h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Main large image */}
      <div className="aspect-[16/9] overflow-hidden rounded-xl cursor-pointer">
        <img
          src={images[0]}
          alt="Main listing image"
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          onClick={() => onImageClick(0)}
        />
      </div>

      {/* Small image grid */}
      <div className="grid grid-cols-4 gap-2 mt-2">
        {images.slice(1).map((image, index) => (
          <div 
            key={index + 1}
            className="aspect-square overflow-hidden rounded-lg cursor-pointer"
            onClick={() => onImageClick(index + 1)}
          >
            <img
              src={image}
              alt={`Gallery image ${index + 2}`}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>
        ))}
      </div>

      {/* View all photos button */}
      <button 
        className="absolute bottom-4 right-4 bg-white bg-opacity-90 hover:bg-opacity-100 px-4 py-2 rounded-lg text-sm font-medium shadow-lg transition-all duration-200"
        onClick={() => onImageClick(0)}
      >
        View all photos
      </button>
    </div>
  );
};
