import { useState, useEffect } from 'react';
import { GalleryImage } from '../types';

const API_URL = 'http://localhost:5000/api/gallery';
const UPLOAD_URL = 'http://localhost:5000/uploads/gallery';

export const useGalleryImages = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(API_URL);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success && result.data && Array.isArray(result.data)) {
        setImages(result.data);
      } else {
        throw new Error('Invalid API response format');
      }
    } catch (err) {
      console.error('Error fetching images:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch images');
      setImages(generateSampleImages());
    } finally {
      setLoading(false);
    }
  };

  const generateSampleImages = (): GalleryImage[] => [
    { id: '1', filename: 'sample1.jpg', originalName: 'Sample Image 1', path: '/sample1.jpg', mimetype: 'image/jpeg', size: 1024000, uploadedAt: new Date().toISOString() },
    { id: '2', filename: 'sample2.jpg', originalName: 'Sample Image 2', path: '/sample2.jpg', mimetype: 'image/jpeg', size: 1024000, uploadedAt: new Date().toISOString() },
    { id: '3', filename: 'sample3.jpg', originalName: 'Sample Image 3', path: '/sample3.jpg', mimetype: 'image/jpeg', size: 1024000, uploadedAt: new Date().toISOString() },
    { id: '4', filename: 'sample4.jpg', originalName: 'Sample Image 4', path: '/sample4.jpg', mimetype: 'image/jpeg', size: 1024000, uploadedAt: new Date().toISOString() },
    { id: '5', filename: 'sample5.jpg', originalName: 'Sample Image 5', path: '/sample5.jpg', mimetype: 'image/jpeg', size: 1024000, uploadedAt: new Date().toISOString() },
    { id: '6', filename: 'sample6.jpg', originalName: 'Sample Image 6', path: '/sample6.jpg', mimetype: 'image/jpeg', size: 1024000, uploadedAt: new Date().toISOString() },
  ];

  const getImageUrl = (image: GalleryImage): string => {
    return `${UPLOAD_URL}/${image.filename}`;
  };

  return {
    images,
    loading,
    error,
    getImageUrl,
    refetch: fetchImages
  };
};
