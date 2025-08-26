interface GalleryHeaderProps {
  imageCount: number;
}

export const GalleryHeader: React.FC<GalleryHeaderProps> = ({ imageCount }) => (
  <div className="max-w-7xl mx-auto mb-6">
   
    {imageCount > 0 && (
      <p className="text-lg mt-2">
        (
        {imageCount} image{imageCount !== 1 ? 's' : ''} loaded)
      </p>
    )}
  </div>
);
