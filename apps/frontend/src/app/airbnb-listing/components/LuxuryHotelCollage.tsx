interface LuxuryHotelCollageProps {
  onImageClick: (index: number) => void;
}

export const LuxuryHotelCollage = ({ onImageClick }: LuxuryHotelCollageProps) => {
  const images = [
    {
      id: 1,
      src: '/resort-aerial-view.jpg',
      alt: 'Rooftop Pool & City View at Dusk',
      aspectRatio: 'aspect-[16/9]',
      gridClass: 'col-span-2 row-span-2'
    },
    {
      id: 2,
      src: '/resort-aerial-view-2.jpg',
      alt: 'Rooftop Pool & Building - Different Angle',
      aspectRatio: 'aspect-square',
      gridClass: 'col-span-1 row-span-1'
    },
    {
      id: 3,
      src: '/resort-aerial-view-3.jpg',
      alt: 'Hotel Lobby/Lounge Interior',
      aspectRatio: 'aspect-[4/3]',
      gridClass: 'col-span-1 row-span-1'
    },
    {
      id: 4,
      src: '/resort-aerial-view-4.jpg',
      alt: 'Another Interior Lobby/Reception Area',
      aspectRatio: 'aspect-[4/3]',
      gridClass: 'col-span-1 row-span-1'
    },
    {
      id: 5,
      src: '/resort-aerial-view-5.jpg',
      alt: 'City Skyline & Viewing Deck',
      aspectRatio: 'aspect-[16/9]',
      gridClass: 'col-span-1 row-span-1'
    },
    {
      id: 6,
      src: '/resort-aerial-view-6.jpg',
      alt: 'Additional Luxury View',
      aspectRatio: 'aspect-square',
      gridClass: 'col-span-1 row-span-1'
    }
  ];

  return (
    <section className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Luxury Hotel Collage Grid */}
        <div className="grid grid-cols-3 gap-4 auto-rows-[200px]">
          {images.map((image, index) => (
            <div
              key={image.id}
              className={`relative overflow-hidden rounded-xl shadow-lg cursor-pointer group ${image.gridClass}`}
              onClick={() => onImageClick(index)}
            >
              <div className={`w-full h-full ${image.aspectRatio}`}>
                <img
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                
                {/* Overlay for the last image with "Show all photos" button */}
                {index === 5 && (
                  <div className="absolute bottom-4 right-4">
                    <button className="bg-white bg-opacity-90 hover:bg-opacity-100 px-4 py-2 rounded-lg text-sm font-medium shadow-lg transition-all duration-200 flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                      </svg>
                      <span>Show all photos</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
