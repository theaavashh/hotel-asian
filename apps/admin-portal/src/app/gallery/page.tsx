'use client';

import { useState, useEffect } from 'react';
import { 
  X, 
  Image as ImageIcon,
  Loader2,
  Upload,
  GripVertical,
  Plus,
  Home,
  Settings
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import toast, { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Breadcrumbs } from '../../components/Breadcrumbs';

interface GalleryImage {
  id: string;
  image: string;
  filename: string;
  size?: number;
  mimetype?: string;
  createdAt: string;
  order?: number;
}

const API_BASE_URL = 'http://localhost:5000/api';

export default function GalleryPage() {
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Fetch existing gallery images
  useEffect(() => {
    fetchGalleryImages();
  }, []);

  const fetchGalleryImages = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/gallery`);
      const result = await response.json();
      
      if (result.success) {
        // Sort images by order if available
        const sortedImages = result.data.sort((a: GalleryImage, b: GalleryImage) => 
          (a.order || 0) - (b.order || 0)
        );
        setGalleryImages(sortedImages);
      } else {
        toast.error('Failed to fetch gallery images');
      }
    } catch (error) {
      console.error('Error fetching images:', error);
      toast.error('Failed to fetch gallery images');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(files);
    
    // Create previews
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.error('Please select at least one image');
      return;
    }

    try {
      setUploading(true);
      
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        if (!file) continue;
        
        const uploadFormData = new FormData();
        uploadFormData.append('image', file);

        const response = await fetch(`${API_BASE_URL}/gallery/upload`, {
          method: 'POST',
          body: uploadFormData,
        });

        if (!response.ok) {
          throw new Error(`Failed to upload ${file.name}`);
        }
      }

      toast.success(`${selectedFiles.length} image(s) uploaded successfully!`);
      setSelectedFiles([]);
      setImagePreviews([]);
      setShowUploadModal(false);
      fetchGalleryImages(); // Refresh gallery
    } catch (error) {
      console.error('Error uploading images:', error);
      toast.error('Failed to upload images');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (image: GalleryImage) => {
    if (!confirm('Are you sure you want to delete this image?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/gallery/${image.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ filename: image.filename }),
      });

      if (response.ok) {
        toast.success('Image deleted successfully');
        fetchGalleryImages(); // Refresh gallery
      } else {
        toast.error('Failed to delete image');
      }
    } catch (error) {
      console.error('Error deleting image:', error);
      toast.error('Failed to delete image');
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }

    try {
      // Update local state immediately for better UX
      const newImages = [...galleryImages];
      const [draggedItem] = newImages.splice(draggedIndex, 1);
      if (draggedItem) {
        newImages.splice(dropIndex, 0, draggedItem);
        
        // Update order numbers
        const updatedImages = newImages.map((image, index) => ({
          ...image,
          order: index
        }));
        
        setGalleryImages(updatedImages);
        setDraggedIndex(null);

        // Update order in database
        const response = await fetch(`${API_BASE_URL}/gallery/reorder`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            images: updatedImages.map((img, index) => ({
              id: img.id,
              order: index
            }))
          }),
        });

        if (response.ok) {
          toast.success('Image order updated successfully');
        } else {
          toast.error('Failed to update order in database');
          // Revert to original order if database update fails
          fetchGalleryImages();
        }
      }
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update image order');
      // Revert to original order if update fails
      fetchGalleryImages();
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setSelectedFiles([]);
    setImagePreviews([]);
  };

  const closeUploadModal = () => {
    setShowUploadModal(false);
    setSelectedFiles([]);
    setImagePreviews([]);
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            {/* Breadcrumb Navigation */}
            <Breadcrumbs
              items={[
                {
                  label: 'Dashboard',
                  href: '/dashboard',
                  icon: Home,
                },
                {
                  label: 'Gallery',
                  href: '/gallery',
                  icon: Settings,
                },
              ]}
            />
            
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Gallery Management</h1>
            <p className="text-gray-600">Upload and manage your hotel gallery images</p>
          </div>
          
          {/* Upload Button */}
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center space-x-2 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            <span>Upload Images</span>
          </button>
        </div>

        {/* Gallery Display Section - Grid Layout with Drag & Drop */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Gallery Images</h2>
          <p className="text-sm text-gray-600 mb-4">Drag images to reorder them. The new order will be saved to the database.</p>
          
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-8 h-6 animate-spin text-purple-600" />
            </div>
          ) : galleryImages.length === 0 ? (
            <div className="text-center py-12">
              <ImageIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500 mb-2">No images uploaded yet</p>
              <p className="text-sm text-gray-400">Click the upload button to add some images</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {galleryImages.map((image, index) => {
                if (!image) return null;
                
                return (
                  <div 
                    key={image.id} 
                    className="relative group cursor-move"
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, index)}
                  >
                    {/* Drag Handle */}
                    <div className="absolute top-2 left-2 bg-white bg-opacity-80 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      <GripVertical className="w-4 h-4 text-gray-600" />
                    </div>
                    
                    <img
                      src={`http://localhost:5000${image.image}`}
                      alt={image.filename}
                      className="w-full h-48 object-cover rounded-lg border border-gray-200 hover:shadow-lg transition-shadow"
                    />
                    
                    {/* Delete Button - Shows on Hover */}
                    <button
                      onClick={() => handleDelete(image)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10"
                      title="Delete image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    
                    {/* Order Number */}
                    <div className="absolute top-2 right-2 bg-purple-600 text-white text-xs px-2 py-1 rounded-full font-medium">
                      {index + 1}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Upload Modal */}
        <AnimatePresence>
          {showUploadModal && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeUploadModal}
                className="fixed inset-0 bg-black bg-opacity-50 z-40"
              />
              
              {/* Modal */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 overflow-y-auto"
              >
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Upload Images</h2>
                    <button
                      onClick={closeUploadModal}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <X className="w-6 h-6 text-gray-600" />
                    </button>
                  </div>
                  
                  {/* File Upload Area */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Choose Images ({selectedFiles.length} selected)
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-purple-400 transition-colors">
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        id="image-upload"
                      />
                      <label htmlFor="image-upload" className="cursor-pointer">
                        <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                        <p className="text-gray-600 mb-2">
                          <span className="font-medium text-purple-600">Click to select</span> or drag and drop
                        </p>
                        <p className="text-sm text-gray-500">PNG, JPG, GIF, WebP up to 10MB each</p>
                        <p className="text-xs text-gray-400 mt-1">You can select multiple images at once</p>
                      </label>
                    </div>
                  </div>

                  {/* Image Previews */}
                  {imagePreviews.length > 0 && (
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-700">
                          Selected Images ({imagePreviews.length})
                        </h3>
                        <button
                          onClick={clearAll}
                          className="text-sm text-red-600 hover:text-red-800 font-medium"
                        >
                          Clear All
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={preview}
                              alt={`Preview ${index + 1}`}
                              className="w-full h-24 object-cover rounded-lg border border-gray-200"
                            />
                            <button
                              onClick={() => removeFile(index)}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Remove image"
                            >
                              <X className="w-3 h-3" />
                            </button>
                            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b-lg">
                              {selectedFiles[index]?.name || 'Image'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Upload Button */}
                  <div className="flex justify-center">
                    <button
                      onClick={handleUpload}
                      disabled={uploading || selectedFiles.length === 0}
                      className="flex items-center space-x-3 bg-purple-600 text-white px-8 py-4 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-lg font-medium w-full"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin" />
                          <span>Uploading {selectedFiles.length} image(s)...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-6 h-6" />
                          <span>Upload {selectedFiles.length} Image(s)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <Toaster position="top-right" />
      </div>
    </AdminLayout>
  );
}
