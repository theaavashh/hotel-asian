'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  X, 
  Bed, 
  Ruler, 
  Image as ImageIcon,
  Save,
  Trash2,
  Edit,
  Eye,
  Loader2
} from 'lucide-react';
import AdminLayout from '../../../components/AdminLayout';
import toast, { Toaster } from 'react-hot-toast';

interface RoomCategoryImage {
  id: string;
  url: string;
  alt: string;
  isPrimary: boolean;
  order: number;
}

interface RoomCategoryAmenity {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

interface RoomCategory {
  id: string;
  title: string;
  description: string;
  numberOfBeds: number;
  squareFeet: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  images: RoomCategoryImage[];
  amenities: RoomCategoryAmenity[];
  _count?: {
    rooms: number;
  };
}

interface CategoryFormData {
  title: string;
  description: string;
  images: File[];
  amenities: string[];
  numberOfBeds: number;
  squareFeet: number;
}

const API_BASE_URL = 'http://localhost:5000/api';

export default function RoomCategoryPage() {
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<RoomCategory | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CategoryFormData>({
    title: '',
    description: '',
    images: [],
    amenities: [],
    numberOfBeds: 1,
    squareFeet: 0
  });
  const [newAmenity, setNewAmenity] = useState('');
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  // Fetch categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/room-categories`);
      const result = await response.json();
      
      if (result.success) {
        setCategories(result.data);
      } else {
        toast.error('Failed to fetch categories');
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof CategoryFormData, value: any) => {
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

  const addAmenity = () => {
    if (newAmenity.trim() && !formData.amenities.includes(newAmenity.trim())) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, newAmenity.trim()]
      }));
      setNewAmenity('');
    }
  };

  const removeAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter(a => a !== amenity)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('Category title is required');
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
      uploadFormData.append('description', formData.description);
      uploadFormData.append('numberOfBeds', formData.numberOfBeds.toString());
      uploadFormData.append('squareFeet', formData.squareFeet.toString());
      
      // Append amenities as JSON string
      uploadFormData.append('amenities', JSON.stringify(formData.amenities));
      
      // Append images
      formData.images.forEach((image, index) => {
        uploadFormData.append('images', image);
      });

      const url = editingCategory 
        ? `${API_BASE_URL}/room-categories/${editingCategory.id}`
        : `${API_BASE_URL}/room-categories`;
      
      const method = editingCategory ? 'PUT' : 'POST';
      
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
        toast.success(editingCategory ? 'Category updated successfully!' : 'Category added successfully!');
        closeModal();
        fetchCategories(); // Refresh the list
      } else {
        toast.error(result.error || 'Operation failed');
      }
    } catch (error) {
      console.error('Error saving category:', error);
      toast.error('Failed to save category');
    } finally {
      setLoading(false);
    }
  };

  const openModal = () => {
    setIsModalOpen(true);
    setEditingCategory(null);
    resetForm();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      images: [],
      amenities: [],
      numberOfBeds: 1,
      squareFeet: 0
    });
    setImagePreviews([]);
    setNewAmenity('');
  };

  const editCategory = (category: RoomCategory) => {
    setEditingCategory(category);
    setFormData({
      title: category.title,
      description: category.description,
      images: [],
      amenities: category.amenities.map(a => a.name),
      numberOfBeds: category.numberOfBeds,
      squareFeet: category.squareFeet
    });
    setImagePreviews(category.images.map(img => img.url));
    setIsModalOpen(true);
  };

  const deleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) {
      return;
    }

    try {
      setLoading(true);
      
      const token = localStorage.getItem('adminToken');
      if (!token) {
        toast.error('Authentication required');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/room-categories/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success('Category deleted successfully!');
        fetchCategories(); // Refresh the list
      } else {
        toast.error(result.message || 'Failed to delete category');
      }
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('Failed to delete category');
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
              <h1 className="text-3xl font-bold text-gray-900">Room Categories</h1>
              <p className="text-gray-600 mt-2">Manage room categories and their specifications</p>
            </div>
            <button
              onClick={openModal}
              className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Category
            </button>
          </div>
        </div>

        {/* Categories List */}
        <div className="bg-white h-[calc(90vh-120px)] rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Existing Categories</h3>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading categories...</p>
            </div>
          ) : categories.length === 0 ? (
            <div className="p-12 text-center">
              <Bed className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No categories yet</h3>
              <p className="text-gray-600 mb-4">Start by adding your first room category</p>
              <button
                onClick={openModal}
                className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add First Category
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {categories.map((category) => (
                <div key={category.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        {/* Category Image */}
                        {category.images.length > 0 && category.images[0] && (
                          <img
                            src={category.images[0]?.url || ''}
                            alt={category.images[0]?.alt || 'Room category'}
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                        )}
                        
                        {/* Category Details */}
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-900 mb-2">
                            {category.title}
                          </h4>
                          <p className="text-gray-600 mb-3 line-clamp-2">
                            {category.description}
                          </p>
                          
                          {/* Quick Stats */}
                          <div className="flex items-center space-x-6 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Bed className="w-4 h-4" />
                              <span>{category.numberOfBeds} bed{category.numberOfBeds !== 1 ? 's' : ''}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Ruler className="w-4 h-4" />
                              <span>{category.squareFeet} sq ft</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <ImageIcon className="w-4 h-4" />
                              <span>{category.images.length} image{category.images.length !== 1 ? 's' : ''}</span>
                            </div>
                            {category._count?.rooms && category._count.rooms > 0 && (
                              <div className="flex items-center space-x-1">
                                <Eye className="w-4 h-4" />
                                <span>{category._count.rooms} room{category._count.rooms !== 1 ? 's' : ''}</span>
                              </div>
                            )}
                          </div>

                          {/* Amenities */}
                          {category.amenities.length > 0 && (
                            <div className="mt-3">
                              <div className="flex flex-wrap gap-2">
                                {category.amenities.slice(0, 5).map((amenity, index) => (
                                  <span
                                    key={index}
                                    className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs"
                                  >
                                    {amenity.name}
                                  </span>
                                ))}
                                {category.amenities.length > 5 && (
                                  <span className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                                    +{category.amenities.length - 5} more
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => editCategory(category)}
                        className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Edit Category"
                        disabled={loading}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteCategory(category.id)}
                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Category"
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

      {/* Modal for Add/Edit Category */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/40 flex items-center justify-end z-50"
            onClick={closeModal}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ 
                type: "spring", 
                damping: 25, 
                stiffness: 200,
                duration: 0.5
              }}
                             className="bg-white h-[98vh] w-full max-w-4xl shadow-2xl overflow-hidden rounded-lg"
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-white rounded-t-lg">
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingCategory ? 'Edit Category' : 'Add New Category'}
                </h2>
                <button
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700 transition-colors p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

                                                           {/* Modal Body - Fixed Layout with Scrollable Content */}
                               <div className="h-[calc(98vh-140px)] flex flex-col">
                                                   <div className="flex-1 overflow-y-auto p-6 pb-6">
                                         <form onSubmit={handleSubmit} className="space-y-4">
                      {/* Two Column Grid Layout - Larger Fields */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Left Column */}
                        <div className="space-y-4">
                         {/* Basic Information */}
                         <div className="space-y-4">
                           <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">Basic Information</h3>
                           
                           <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2">
                               <label className="block text-sm font-medium text-gray-700">
                                 Category Title *
                               </label>
                               <input
                                 type="text"
                                 value={formData.title}
                                 onChange={(e) => handleInputChange('title', e.target.value)}
                                 className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                 placeholder="e.g., Deluxe Room"
                               />
                             </div>

                             <div className="space-y-2">
                               <label className="block text-sm font-medium text-gray-700">
                                 Number of Beds
                               </label>
                               <input
                                 type="number"
                                 min="1"
                                 value={formData.numberOfBeds}
                                 onChange={(e) => handleInputChange('numberOfBeds', parseInt(e.target.value))}
                                 className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                               />
                             </div>
                           </div>

                           <div className="space-y-2">
                             <label className="block text-sm font-medium text-gray-700">
                               Square Feet
                             </label>
                             <input
                               type="number"
                               min="0"
                               value={formData.squareFeet}
                               onChange={(e) => handleInputChange('squareFeet', parseInt(e.target.value))}
                               className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                               placeholder="e.g., 400"
                             />
                           </div>
                         </div>

                         {/* Description */}
                         <div className="space-y-2">
                           <label className="block text-sm font-medium text-gray-700">
                             Description
                           </label>
                           <textarea
                             value={formData.description}
                             onChange={(e) => handleInputChange('description', e.target.value)}
                             rows={4}
                             className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                             placeholder="Describe the room category..."
                           />
                         </div>

                                                   {/* Amenities */}
                          <div className="space-y-4 mb-8">
                            <label className="block text-sm font-medium text-gray-700">
                              Amenities
                            </label>
                            
                            <div className="flex space-x-3">
                              <input
                                type="text"
                                value={newAmenity}
                                onChange={(e) => setNewAmenity(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
                                className="flex-1 px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                placeholder="e.g., WiFi, AC, Mini Bar"
                              />
                              <button
                                type="button"
                                onClick={addAmenity}
                                className="px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-base"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Amenities List */}
                            {formData.amenities.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {formData.amenities.map((amenity, index) => (
                                  <span
                                    key={index}
                                    className="inline-flex items-center px-3 py-2 bg-purple-100 text-purple-800 rounded-full text-sm"
                                  >
                                    {amenity}
                                    <button
                                      type="button"
                                      onClick={() => removeAmenity(amenity)}
                                      className="ml-2 text-purple-600 hover:text-purple-800"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                       </div>

                                               {/* Right Column */}
                        <div className="space-y-4">
                         {/* Images */}
                         <div className="space-y-4">
                           <label className="block text-sm font-medium text-gray-700">
                             Images *
                           </label>
                           
                           {/* Image Upload */}
                           <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                             <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                             <p className="text-sm text-gray-600 mb-3">Upload multiple images</p>
                             <input
                               type="file"
                               multiple
                               accept="image/*"
                               onChange={handleImageUpload}
                               className="hidden"
                               id="image-upload"
                             />
                             <label
                               htmlFor="image-upload"
                               className="inline-flex items-center px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors cursor-pointer text-base"
                             >
                               <Plus className="w-4 h-4 mr-2" />
                               Choose Images
                             </label>
                           </div>

                           {/* Image Previews */}
                           {imagePreviews.length > 0 && (
                             <div className="grid grid-cols-2 gap-3">
                               {imagePreviews.map((preview, index) => (
                                 <div key={index} className="relative group">
                                   <img
                                     src={preview}
                                     alt={`Preview ${index + 1}`}
                                     className="w-full h-24 object-cover rounded-lg"
                                   />
                                   <button
                                     type="button"
                                     onClick={() => removeImage(index)}
                                     className="absolute top-2 right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                                   >
                                     <X className="w-3 h-3" />
                                   </button>
                                 </div>
                               ))}
                             </div>
                           )}
                         </div>
                       </div>
                     </div>

                                                                                       {/* Form Actions - Fixed at Bottom */}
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
                           {editingCategory ? 'Update Category' : 'Add Category'}
                         </button>
                       </div>
                     </div>
                   </form>
                 </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Scrollbar Styles */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e7eb;
          border-radius: 2px;
          min-height: 20px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d1d5db;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:active {
          background: #9ca3af;
        }
        
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #e5e7eb transparent;
        }
      `}</style>
    </AdminLayout>
  );
}
