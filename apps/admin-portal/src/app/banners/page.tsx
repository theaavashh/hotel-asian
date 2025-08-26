'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  X, 
  Image as ImageIcon,
  Save,
  Trash2,
  Edit,
  Loader2,
  Home,
  Settings,
  GripVertical,
  Type,
  MessageSquare,
  Power,
  PowerOff
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import toast, { Toaster } from 'react-hot-toast';
import { Breadcrumbs } from '../../components/Breadcrumbs';

interface BannerImage {
  id: string;
  image: string;
  order: number;
  createdAt: string;
}

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  images: BannerImage[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface BannerFormData {
  title: string;
  subtitle: string;
  images: File[];
}

const API_BASE_URL = 'http://localhost:5000';

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<BannerFormData>({
    title: '',
    subtitle: '',
    images: []
  });
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Fetch data on component mount
  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      
      const token = localStorage.getItem('adminToken');
      if (!token) {
        toast.error('Authentication required');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/banners`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const result = await response.json();
      
      if (result.success) {
        setBanners(result.data);
      } else {
        toast.error(result.error || 'Failed to fetch banners');
      }
    } catch (error) {
      console.error('Error fetching banners:', error);
      toast.error('Failed to fetch banners');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof BannerFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...files]
      }));

      // Create previews
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          setImagePreviews(prev => [...prev, e.target?.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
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
      const newImages = [...formData.images];
      const [draggedItem] = newImages.splice(draggedIndex, 1);
      if (draggedItem) {
        newImages.splice(dropIndex, 0, draggedItem);
        
        setFormData(prev => ({
          ...prev,
          images: newImages
        }));
        setDraggedIndex(null);

        // Update image previews order
        const newPreviews = [...imagePreviews];
        const [draggedPreview] = newPreviews.splice(draggedIndex, 1);
        if (draggedPreview) {
          newPreviews.splice(dropIndex, 0, draggedPreview);
          setImagePreviews(newPreviews);
        }
      }
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update image order');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }

    if (!formData.subtitle.trim()) {
      toast.error('Subtitle is required');
      return;
    }

    if (formData.images.length === 0) {
      toast.error('At least one image is required');
      return;
    }

    try {
      setLoading(true);
      
      // Create FormData for multipart/form-data submission
      const uploadFormData = new FormData();
      uploadFormData.append('title', formData.title);
      uploadFormData.append('subtitle', formData.subtitle);
      
      // Append images in order
      formData.images.forEach((image) => {
        uploadFormData.append('images', image);
      });

      const url = editingBanner 
        ? `${API_BASE_URL}/api/banners/${editingBanner.id}`
        : `${API_BASE_URL}/api/banners`;
      
      const method = editingBanner ? 'PUT' : 'POST';
      
      const token = localStorage.getItem('adminToken');
      if (!token) {
        toast.error('Authentication required');
        return;
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: uploadFormData
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success(editingBanner ? 'Banner updated successfully!' : 'Banner added successfully!');
        closeModal();
        fetchBanners(); // Refresh the list
      } else {
        toast.error(result.error || 'Operation failed');
      }
    } catch (error) {
      console.error('Error saving banner:', error);
      toast.error('Failed to save banner');
    } finally {
      setLoading(false);
    }
  };

  const openModal = () => {
    setIsModalOpen(true);
    setEditingBanner(null);
    resetForm();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingBanner(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      images: []
    });
    setImagePreviews([]);
  };

  const editBanner = (banner: Banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle,
      images: []
    });
    setImagePreviews(banner.images.map(img => `${API_BASE_URL}/${img.image}`));
    setIsModalOpen(true);
  };

  const deleteBanner = async (id: string) => {
    if (!confirm('Are you sure you want to delete this banner? This action cannot be undone.')) {
      return;
    }

    try {
      setLoading(true);
      
      const token = localStorage.getItem('adminToken');
      if (!token) {
        toast.error('Authentication required');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/banners/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success('Banner deleted successfully!');
        fetchBanners(); // Refresh the list
      } else {
        toast.error(result.error || 'Failed to delete banner');
      }
    } catch (error) {
      console.error('Error deleting banner:', error);
      toast.error('Failed to delete banner');
    } finally {
      setLoading(false);
    }
  };

  const toggleBannerStatus = async (id: string) => {
    try {
      setLoading(true);
      
      const token = localStorage.getItem('adminToken');
      if (!token) {
        toast.error('Authentication required');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/banners/${id}/toggle`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success(result.message);
        fetchBanners(); // Refresh the list
      } else {
        toast.error(result.error || 'Failed to toggle banner status');
      }
    } catch (error) {
      console.error('Error toggling banner status:', error);
      toast.error('Failed to toggle banner status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <Toaster position="top-right" />
      
      <div className="max-w-6xl mx-auto mt-20">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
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
                    label: 'Banners',
                    href: '/banners',
                    icon: Settings,
                  },
                ]}
              />
              
              <h1 className="text-3xl font-bold text-gray-900 mt-4">Banner Management</h1>
              <p className="text-gray-600 mt-2">Manage website banners with multiple images, titles, and subtitles</p>
            </div>
            <button
              onClick={openModal}
              className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Banner
            </button>
          </div>
        </div>

        {/* Banners List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-[70vh]">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Existing Banners</h3>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading banners...</p>
            </div>
          ) : banners.length === 0 ? (
            <div className="p-12 text-center">
              <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No banners yet</h3>
              <p className="text-gray-600 mb-4">Start by adding your first banner</p>
              <button
                onClick={openModal}
                className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add First Banner
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {banners.map((banner) => (
                <div key={banner.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-start space-x-4">
                        {/* Banner Images Preview */}
                        <div className="flex space-x-2">
                          {banner.images.slice(0, 3).map((image, index) => (
                            <img
                              key={image.id}
                              src={`${API_BASE_URL}${image.image}`}
                              alt={`Banner ${index + 1}`}
                              className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                            />
                          ))}
                          {banner.images.length > 3 && (
                            <div className="w-20 h-20 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                              <span className="text-sm text-gray-500">+{banner.images.length - 3}</span>
                            </div>
                          )}
                        </div>
                        
                        {/* Banner Details */}
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h4 className="text-lg font-semibold text-gray-900">{banner.title}</h4>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              banner.isActive 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-orange-100 text-orange-800'
                            }`}>
                              {banner.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          
                          <p className="text-gray-600 mb-3">{banner.subtitle}</p>
                          
                          {/* Quick Stats */}
                          <div className="flex items-center space-x-6 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <ImageIcon className="w-4 h-4" />
                              <span>{banner.images.length} image{banner.images.length !== 1 ? 's' : ''}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <span>Created: {new Date(banner.createdAt).toLocaleDateString()}</span>
                            </div>
                            {banner.updatedAt !== banner.createdAt && (
                              <div className="flex items-center space-x-1">
                                <span>Updated: {new Date(banner.updatedAt).toLocaleDateString()}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => toggleBannerStatus(banner.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          banner.isActive 
                            ? 'text-green-600 hover:text-green-700 hover:bg-green-50' 
                            : 'text-orange-600 hover:text-orange-700 hover:bg-orange-50'
                        }`}
                        title={banner.isActive ? 'Deactivate Banner' : 'Activate Banner'}
                        disabled={loading}
                      >
                        {banner.isActive ? (
                          <PowerOff className="w-4 h-4" />
                        ) : (
                          <Power className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => editBanner(banner)}
                        className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Edit Banner"
                        disabled={loading}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteBanner(banner.id)}
                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Banner"
                        disabled={loading}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal for Add/Edit Banner */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
            onClick={closeModal}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white w-full max-w-4xl max-h-[90vh] shadow-2xl rounded-lg overflow-hidden"
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-white rounded-t-lg">
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingBanner ? 'Edit Banner' : 'Add New Banner'}
                </h2>
                <button
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700 transition-colors p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="max-h-[calc(90vh-140px)] overflow-y-auto p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Banner Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">Banner Information</h3>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Title *
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => handleInputChange('title', e.target.value)}
                        className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="Enter banner title..."
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Subtitle *
                      </label>
                      <textarea
                        value={formData.subtitle}
                        onChange={(e) => handleInputChange('subtitle', e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                        placeholder="Enter banner subtitle..."
                      />
                    </div>
                  </div>

                  {/* Image Upload */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">Banner Images</h3>
                    
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-sm text-gray-600 mb-3">Upload multiple images for your banner</p>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        id="banner-image-upload"
                      />
                      <label
                        htmlFor="banner-image-upload"
                        className="inline-flex items-center px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors cursor-pointer text-base"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Choose Images
                      </label>
                    </div>

                    {/* Image Previews with Drag & Drop */}
                    {imagePreviews.length > 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-medium text-gray-700">Image Previews (Drag to reorder)</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {imagePreviews.map((preview, index) => (
                            <div 
                              key={index} 
                              className="relative group cursor-move"
                              draggable
                              onDragStart={(e) => handleDragStart(e, index)}
                              onDragOver={(e) => handleDragOver(e)}
                              onDrop={(e) => handleDrop(e, index)}
                            >
                              {/* Drag Handle */}
                              <div className="absolute top-2 left-2 bg-white bg-opacity-80 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                <GripVertical className="w-4 h-4 text-gray-600" />
                              </div>
                              
                              <img
                                src={preview}
                                alt={`Preview ${index + 1}`}
                                className="w-full h-32 object-cover rounded-lg border border-gray-200 hover:shadow-lg transition-shadow"
                              />
                              
                              {/* Remove Button */}
                              <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                              >
                                <X className="w-3 h-3" />
                              </button>
                              
                              {/* Order Number */}
                              <div className="absolute bottom-2 left-2 bg-purple-600 text-white text-xs px-2 py-1 rounded-full font-medium">
                                {index + 1}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Form Actions */}
                  <div className="bg-white border-t border-gray-200 p-6 rounded-b-lg">
                    <div className="flex items-center justify-end space-x-4">
                      <button
                        type="button"
                        onClick={closeModal}
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-base"
                        disabled={loading}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center text-base"
                      >
                        {loading ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4 mr-2" />
                        )}
                        {editingBanner ? 'Update Banner' : 'Add Banner'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}