'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  X, 
  Save, 
  Camera,
  Bed,
  Users,
  MapPin,
  Wifi,
  Car,
  Shield,
  Clock,
  DollarSign,
  Star,
  Settings,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import AdminLayout from '../../components/AdminLayout';

interface RoomCategory {
  id: string;
  title: string;
  description: string;
  shortDescription?: string;
  numberOfBeds?: number;
  bedType: string[];
  squareFeet?: number;
  maxOccupancy?: number;
  minStay?: number;
  maxStay?: number;
  basePrice: number;
  weekendPrice?: number;
  holidayPrice?: number;
  currency?: string;
  roomFeatures: string[];
  roomStyle?: string;
  floorNumber?: number;
  hasElevator: boolean;
  isWheelchairAccessible: boolean;
  bathroomType?: string;
  numberOfBathrooms?: number;
  bathroomFeatures: string[];
  hasKitchen: boolean;
  kitchenFeatures: string[];
  diningArea: boolean;
  entertainment: string[];
  wifi: boolean;
  wifiSpeed?: string;
  workspace: boolean;
  airConditioning: boolean;
  heating: boolean;
  climateControl?: string;
  safetyFeatures: string[];
  securityFeatures: string[];
  accessibilityFeatures: string[];
  checkInTime?: string;
  checkOutTime?: string;
  earlyCheckIn: boolean;
  lateCheckOut: boolean;
  smokingPolicy?: string;
  petPolicy?: string;
  partyPolicy?: string;
  cancellationPolicy?: string;
  instantBookable: boolean;
  requiresApproval: boolean;
  houseRules: string[];
  nearbyAttractions: string[];
  transportation: string[];
  metaTitle?: string;
  metaDescription?: string;
  keywords: string[];
  featured: boolean;
  popular: boolean;
  isActive: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  seasonalPricing?: any;
  images: string[]; // Added for image management
}

const validationSchema = yup.object({
  title: yup.string().required('Title is required'),
  description: yup.string().required('Description is required'),
  shortDescription: yup.string().optional(),
  numberOfBeds: yup.number().optional().min(1, 'Must have at least 1 bed'),
  bedType: yup.array().of(yup.string()).default([]),
  squareFeet: yup.number().optional().min(1, 'Must be greater than 0'),
  maxOccupancy: yup.number().optional().min(1, 'Must be at least 1'),
  minStay: yup.number().optional().min(1, 'Must be at least 1'),
  maxStay: yup.number().optional().min(1, 'Must be at least 1'),
  basePrice: yup.number().required('Base price is required').min(0, 'Price must be non-negative'),
  weekendPrice: yup.number().optional().min(0, 'Price must be non-negative'),
  holidayPrice: yup.number().optional().min(0, 'Price must be non-negative'),
  currency: yup.string().optional().default('USD'),
  roomFeatures: yup.array().of(yup.string()).default([]),
  roomStyle: yup.string().optional(),
  floorNumber: yup.number().optional().min(0),
  hasElevator: yup.boolean().default(false),
  isWheelchairAccessible: yup.boolean().default(false),
  bathroomType: yup.string().optional(),
  numberOfBathrooms: yup.number().optional().min(1, 'Must have at least 1 bathroom'),
  bathroomFeatures: yup.array().of(yup.string()).default([]),
  hasKitchen: yup.boolean().default(false),
  kitchenFeatures: yup.array().of(yup.string()).default([]),
  diningArea: yup.boolean().default(false),
  entertainment: yup.array().of(yup.string()).default([]),
  wifi: yup.boolean().default(true),
  wifiSpeed: yup.string().optional(),
  workspace: yup.boolean().default(false),
  airConditioning: yup.boolean().default(true),
  heating: yup.boolean().default(true),
  climateControl: yup.string().optional(),
  safetyFeatures: yup.array().of(yup.string()).default([]),
  securityFeatures: yup.array().of(yup.string()).default([]),
  accessibilityFeatures: yup.array().of(yup.string()).default([]),
  checkInTime: yup.string().optional(),
  checkOutTime: yup.string().optional(),
  earlyCheckIn: yup.boolean().default(false),
  lateCheckOut: yup.boolean().default(false),
  smokingPolicy: yup.string().optional(),
  petPolicy: yup.string().optional(),
  partyPolicy: yup.string().optional(),
  cancellationPolicy: yup.string().optional(),
  instantBookable: yup.boolean().default(false),
  requiresApproval: yup.boolean().default(true),
  houseRules: yup.array().of(yup.string()).default([]),
  nearbyAttractions: yup.array().of(yup.string()).default([]),
  transportation: yup.array().of(yup.string()).default([]),
  metaTitle: yup.string().optional(),
  metaDescription: yup.string().optional(),
  keywords: yup.array().of(yup.string()).default([]),
  featured: yup.boolean().default(false),
  popular: yup.boolean().default(false),
  isActive: yup.boolean().default(true),
  isPublished: yup.boolean().default(true), // Default to published
  sortOrder: yup.number().default(0),
  seasonalPricing: yup.object().optional(),
  images: yup.array().of(yup.string()).default([]), // Added for image validation
});

export default function RoomCategoriesPage() {
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<RoomCategory | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
    setValue
  } = useForm<RoomCategory>({
    resolver: yupResolver(validationSchema) as any,
    defaultValues: {
      title: '',
      description: '',
      shortDescription: '',
      numberOfBeds: undefined,
      bedType: [],
      squareFeet: undefined,
      maxOccupancy: undefined,
      minStay: undefined,
      maxStay: undefined,
      basePrice: 100,
      currency: 'USD',
      roomFeatures: [],
      hasElevator: false,
      isWheelchairAccessible: false,
      bathroomType: undefined,
      numberOfBathrooms: undefined,
      bathroomFeatures: [],
      hasKitchen: false,
      kitchenFeatures: [],
      diningArea: false,
      entertainment: [],
      wifi: true,
      workspace: false,
      airConditioning: true,
      heating: true,
      safetyFeatures: [],
      securityFeatures: [],
      accessibilityFeatures: [],
      checkInTime: undefined,
      checkOutTime: undefined,
      earlyCheckIn: false,
      lateCheckOut: false,
      smokingPolicy: undefined,
      petPolicy: undefined,
      partyPolicy: undefined,
      cancellationPolicy: undefined,
      instantBookable: false,
      requiresApproval: true,
      houseRules: [],
      nearbyAttractions: [],
      transportation: [],
      keywords: [],
      featured: false,
      popular: false,
      isActive: true,
      isPublished: true, // Default to published
      sortOrder: 0,
      seasonalPricing: {},
      images: [], // Initialize images
    }
  });

  const watchedValues = watch();

  const openModal = (category?: RoomCategory) => {
    if (category) {
      setEditingCategory(category);
      reset(category);
    } else {
      setEditingCategory(null);
      reset();
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCategory(null);
    reset();
    setImageFiles([]);
    setImagePreviewUrls([]);
  };

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      // Create FormData to handle both form data and images
      const formData = new FormData();
      
      // Add all form fields, handling undefined values
      Object.keys(data).forEach(key => {
        if (key === 'images') {
          // Skip images field as we'll handle it separately
          return;
        }
        if (data[key] !== undefined && data[key] !== null) {
          if (Array.isArray(data[key])) {
            formData.append(key, JSON.stringify(data[key]));
          } else {
            formData.append(key, data[key]);
          }
        }
      });
      
      // Add image files
      if (imageFiles.length > 0) {
        imageFiles.forEach(file => {
          formData.append('images', file);
        });
      }
      
      if (editingCategory) {
        // Update existing category
        const response = await fetch(`http://localhost:5000/api/room-categories/${editingCategory.id}`, {
          method: 'PUT',
          body: formData, // Send FormData instead of JSON
        });
        if (response.ok) {
          const result = await response.json();
          // Update local state
          setCategories(categories.map(cat => 
            cat.id === editingCategory.id ? result.data : cat
          ));
        }
      } else {
        // Create new category
        const response = await fetch('http://localhost:5000/api/room-categories', {
          method: 'POST',
          body: formData, // Send FormData instead of JSON
        });
        if (response.ok) {
          const result = await response.json();
          setCategories([...categories, result.data]);
        }
      }
      
      // Clear image state
      setImageFiles([]);
      setImagePreviewUrls([]);
      closeModal();
    } catch (error) {
      console.error('Error saving category:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id: string) => {
    if (confirm('Are you sure you want to delete this category?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/room-categories/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          setCategories(categories.filter(cat => cat.id !== id));
        }
      } catch (error) {
        console.error('Error deleting category:', error);
      }
    }
  };

  const addArrayItem = (field: keyof RoomCategory, value: string) => {
    const currentValues = watchedValues[field] as string[] || [];
    setValue(field as any, [...currentValues, value]);
  };

  const removeArrayItem = (field: keyof RoomCategory, index: number) => {
    const currentValues = watchedValues[field] as string[] || [];
    setValue(field as any, currentValues.filter((_, i) => i !== index));
  };

  // Image handling functions
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFiles = (files: FileList) => {
    const newFiles = Array.from(files).filter(file => 
      file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024 // 5MB limit
    );
    
    if (newFiles.length === 0) return;
    
    setImageFiles(prev => [...prev, ...newFiles]);
    
    // Generate preview URLs
    newFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviewUrls(prev => [...prev, e.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async (): Promise<string[]> => {
    if (imageFiles.length === 0) return [];
    
    setUploadingImages(true);
    const uploadedUrls: string[] = [];
    
    try {
      for (const file of imageFiles) {
        const formData = new FormData();
        formData.append('image', file);
        
        const response = await fetch('http://localhost:5000/api/upload', {
          method: 'POST',
          body: formData,
        });
        
        if (response.ok) {
          const result = await response.json();
          uploadedUrls.push(result.url);
        }
      }
    } catch (error) {
      console.error('Error uploading images:', error);
    } finally {
      setUploadingImages(false);
    }
    
    return uploadedUrls;
  };

  useEffect(() => {
    // Fetch categories on component mount
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/room-categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data.data || []); // Extract data from response
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  return (
    <AdminLayout>
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Room Categories</h1>
            <p className="text-gray-600">Manage your hotel room categories and amenities</p>
          </div>
          <button
            onClick={() => openModal()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </button>
        </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <div key={category.id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="p-4">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold text-gray-900">{category.title}</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => openModal(category)}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteCategory(category.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <p className="text-gray-600 text-sm mb-3">{category.shortDescription || category.description}</p>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                {category.numberOfBeds && (
                  <div className="flex items-center gap-2">
                    <Bed className="w-4 h-4 text-gray-500" />
                    <span>{category.numberOfBeds} bed{category.numberOfBeds > 1 ? 's' : ''}</span>
                  </div>
                )}
                {category.maxOccupancy && (
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-500" />
                    <span>Up to {category.maxOccupancy}</span>
                  </div>
                )}
                {category.squareFeet && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span>{category.squareFeet} sq ft</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-gray-500" />
                  <span>${category.basePrice}</span>
                </div>
              </div>
              
              <div className="mt-3 flex flex-wrap gap-1">
                {category.roomFeatures.slice(0, 3).map((feature, index) => (
                  <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                    {feature}
                  </span>
                ))}
                {category.roomFeatures.length > 3 && (
                  <span className="text-gray-500 text-xs">+{category.roomFeatures.length - 3} more</span>
                )}
              </div>
              
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 text-xs rounded ${
                    category.isPublished ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {category.isPublished ? 'Published' : 'Draft'}
                  </span>
                  {category.featured && (
                    <span className="bg-purple-100 text-purple-800 px-2 py-1 text-xs rounded">
                      Featured
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm text-gray-600">4.8</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {editingCategory ? 'Edit Room Category' : 'Add Room Category'}
                  </h2>
                  <button onClick={closeModal} className="text-gray-500 hover:text-gray-700">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {/* Basic Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Title *
                      </label>
                      <Controller
                        name="title"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="text"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Deluxe King Room"
                          />
                        )}
                      />
                      {errors.title && (
                        <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Room Style
                      </label>
                      <Controller
                        name="roomStyle"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Style</option>
                            <option value="Modern">Modern</option>
                            <option value="Traditional">Traditional</option>
                            <option value="Luxury">Luxury</option>
                            <option value="Minimalist">Minimalist</option>
                            <option value="Vintage">Vintage</option>
                          </select>
                        )}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description *
                    </label>
                    <Controller
                      name="description"
                      control={control}
                      render={({ field }) => (
                        <textarea
                          {...field}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Detailed description of the room..."
                        />
                      )}
                    />
                    {errors.description && (
                      <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Short Description
                    </label>
                    <Controller
                      name="shortDescription"
                      control={control}
                      render={({ field }) => (
                        <textarea
                          {...field}
                          rows={2}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Brief description for listings..."
                        />
                      )}
                    />
                  </div>

                  {/* Image Upload Section */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Room Images
                    </label>
                    <p className="text-sm text-gray-500 mb-4">
                      Upload multiple images to showcase your room. Drag & drop or click to select. Max 5MB per image.
                    </p>
                    
                    {/* Drag & Drop Zone */}
                    <div
                      className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                        dragActive 
                          ? 'border-blue-400 bg-blue-50' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                    >
                      <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-lg font-medium text-gray-700 mb-2">
                        {dragActive ? 'Drop images here' : 'Drag & drop images here'}
                      </p>
                      <p className="text-sm text-gray-500 mb-4">
                        or click to browse files
                      </p>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) => e.target.files && handleFiles(e.target.files)}
                        className="hidden"
                        id="image-upload"
                      />
                      <label
                        htmlFor="image-upload"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                      >
                        <Camera className="w-4 h-4 mr-2" />
                        Select Images
                      </label>
                    </div>

                    {/* Image Previews */}
                    {(imagePreviewUrls.length > 0 || (watchedValues.images && watchedValues.images.length > 0)) && (
                      <div className="mt-6">
                        <h4 className="text-sm font-medium text-gray-700 mb-3">Image Previews</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {/* New uploaded images */}
                          {imagePreviewUrls.map((url, index) => (
                            <div key={`new-${index}`} className="relative group">
                              <img
                                src={url}
                                alt={`Preview ${index + 1}`}
                                className="w-full h-24 object-cover rounded-lg border border-gray-200"
                              />
                              <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                              >
                                <X className="w-3 h-3" />
                              </button>
                              <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                                New
                              </div>
                            </div>
                          ))}
                          
                          {/* Existing images */}
                          {watchedValues.images?.map((url, index) => (
                            <div key={`existing-${index}`} className="relative group">
                              <img
                                src={url}
                                alt={`Existing ${index + 1}`}
                                className="w-full h-24 object-cover rounded-lg border border-gray-200"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const newImages = watchedValues.images?.filter((_, i) => i !== index) || [];
                                  setValue('images', newImages);
                                }}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                              >
                                <X className="w-3 h-3" />
                              </button>
                              <div className="absolute bottom-1 left-1 bg-green-600 text-white text-xs px-2 py-1 rounded">
                                Existing
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Upload Progress */}
                    {uploadingImages && (
                      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-3"></div>
                          <span className="text-sm text-blue-700">Uploading images...</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Room Specifications */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Number of Beds *
                      </label>
                      <Controller
                        name="numberOfBeds"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="number"
                            min="1"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      />
                      {errors.numberOfBeds && (
                        <p className="text-red-500 text-sm mt-1">{errors.numberOfBeds.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Max Occupancy *
                      </label>
                      <Controller
                        name="maxOccupancy"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="number"
                            min="1"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      />
                      {errors.maxOccupancy && (
                        <p className="text-red-500 text-sm mt-1">{errors.maxOccupancy.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Square Feet *
                      </label>
                      <Controller
                        name="squareFeet"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="number"
                            min="1"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      />

                    </div>
                  </div>

                  {/* Bed Types */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bed Types
                    </label>
                    <div className="space-y-2">
                      {watchedValues.bedType?.map((bedType, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="text"
                            value={bedType}
                            onChange={(e) => {
                              const newBedTypes = [...(watchedValues.bedType || [])];
                              newBedTypes[index] = e.target.value;
                              setValue('bedType', newBedTypes);
                            }}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 1 King Bed, 2 Twin Beds"
                          />
                          <button
                            type="button"
                            onClick={() => removeArrayItem('bedType', index)}
                            className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addArrayItem('bedType', '')}
                        className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                      >
                        + Add Bed Type
                      </button>
                    </div>
                  </div>

                  {/* Stay Duration */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Minimum Stay (nights)
                      </label>
                      <Controller
                        name="minStay"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="number"
                            min="1"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      />

                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Maximum Stay (nights)
                      </label>
                      <Controller
                        name="maxStay"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="number"
                            min="1"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      />

                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Base Price *
                      </label>
                      <Controller
                        name="basePrice"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="number"
                            min="0"
                            step="0.01"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      />
                      {errors.basePrice && (
                        <p className="text-red-500 text-sm mt-1">{errors.basePrice.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Weekend Price
                      </label>
                      <Controller
                        name="weekendPrice"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="number"
                            min="0"
                            step="0.01"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Holiday Price
                      </label>
                      <Controller
                        name="holidayPrice"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="number"
                            min="0"
                            step="0.01"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      />
                    </div>
                  </div>

                  {/* Currency */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Currency
                    </label>
                    <Controller
                      name="currency"
                      control={control}
                      render={({ field }) => (
                        <select
                          {...field}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select Currency</option>
                          <option value="USD">USD ($)</option>
                          <option value="EUR">EUR (€)</option>
                          <option value="GBP">GBP (£)</option>
                          <option value="JPY">JPY (¥)</option>
                          <option value="CAD">CAD (C$)</option>
                          <option value="AUD">AUD (A$)</option>
                          <option value="CHF">CHF (CHF)</option>
                          <option value="CNY">CNY (¥)</option>
                          <option value="INR">INR (₹)</option>
                          <option value="BRL">BRL (R$)</option>
                        </select>
                      )}
                    />

                  </div>

                  {/* WiFi & Technology */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        WiFi Speed
                      </label>
                      <Controller
                        name="wifiSpeed"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Speed</option>
                            <option value="Basic">Basic (Up to 10 Mbps)</option>
                            <option value="Standard">Standard (Up to 25 Mbps)</option>
                            <option value="High-speed">High-speed (Up to 100 Mbps)</option>
                            <option value="Ultra High-speed">Ultra High-speed (Up to 1 Gbps)</option>
                            <option value="Fiber Optic">Fiber Optic (1+ Gbps)</option>
                          </select>
                        )}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Climate Control Type
                      </label>
                      <Controller
                        name="climateControl"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Type</option>
                            <option value="Individual">Individual Control</option>
                            <option value="Central">Central System</option>
                            <option value="Zone">Zone Control</option>
                            <option value="Smart">Smart Thermostat</option>
                            <option value="None">No Climate Control</option>
                          </select>
                        )}
                      />
                    </div>
                  </div>

                  {/* Room Features & Style */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Floor Number
                      </label>
                      <Controller
                        name="floorNumber"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="number"
                            min="0"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 3"
                          />
                        )}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Room Style
                      </label>
                      <Controller
                        name="roomStyle"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Style</option>
                            <option value="Modern">Modern</option>
                            <option value="Traditional">Traditional</option>
                            <option value="Luxury">Luxury</option>
                            <option value="Minimalist">Minimalist</option>
                            <option value="Vintage">Vintage</option>
                            <option value="Contemporary">Contemporary</option>
                            <option value="Rustic">Rustic</option>
                            <option value="Industrial">Industrial</option>
                            <option value="Scandinavian">Scandinavian</option>
                            <option value="Mediterranean">Mediterranean</option>
                          </select>
                        )}
                      />
                    </div>
                  </div>

                  {/* Bathroom Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Bathroom Type
                      </label>
                      <Controller
                        name="bathroomType"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Type</option>
                            <option value="Private">Private</option>
                            <option value="Shared">Shared</option>
                            <option value="En-suite">En-suite</option>
                            <option value="Half Bath">Half Bath</option>
                            <option value="Full Bath">Full Bath</option>
                            <option value="Master Bath">Master Bath</option>
                          </select>
                        )}
                      />

                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Number of Bathrooms
                      </label>
                      <Controller
                        name="numberOfBathrooms"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="number"
                            min="1"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      />

                    </div>
                  </div>

                  {/* Bathroom Features */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bathroom Features
                    </label>
                    <div className="space-y-2">
                      {watchedValues.bathroomFeatures?.map((feature, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="text"
                            value={feature}
                            onChange={(e) => {
                              const newFeatures = [...(watchedValues.bathroomFeatures || [])];
                              newFeatures[index] = e.target.value;
                              setValue('bathroomFeatures', newFeatures);
                            }}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., Rain Shower, Bathtub, Bidet, Heated Towel Rack"
                          />
                          <button
                            type="button"
                            onClick={() => removeArrayItem('bathroomFeatures', index)}
                            className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addArrayItem('bathroomFeatures', '')}
                        className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                      >
                        + Add Bathroom Feature
                      </button>
                    </div>
                  </div>

                  {/* Kitchen & Dining */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Kitchen Features
                      </label>
                      <div className="space-y-2">
                        {watchedValues.kitchenFeatures?.map((feature, index) => (
                          <div key={index} className="flex gap-2">
                            <input
                              type="text"
                              value={feature}
                              onChange={(e) => {
                                const newFeatures = [...(watchedValues.kitchenFeatures || [])];
                                newFeatures[index] = e.target.value;
                                setValue('kitchenFeatures', newFeatures);
                              }}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., Refrigerator, Microwave, Coffee Maker, Dishwasher"
                            />
                            <button
                              type="button"
                              onClick={() => removeArrayItem('kitchenFeatures', index)}
                              className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addArrayItem('kitchenFeatures', '')}
                          className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                        >
                          + Add Kitchen Feature
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Entertainment Features
                      </label>
                      <div className="space-y-2">
                        {watchedValues.entertainment?.map((feature, index) => (
                          <div key={index} className="flex gap-2">
                            <input
                              type="text"
                              value={feature}
                              onChange={(e) => {
                                const newFeatures = [...(watchedValues.entertainment || [])];
                                newFeatures[index] = e.target.value;
                                setValue('entertainment', newFeatures);
                              }}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., Smart TV, Netflix, Sound System, Gaming Console"
                            />
                            <button
                              type="button"
                              onClick={() => removeArrayItem('entertainment', index)}
                              className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addArrayItem('entertainment', '')}
                          className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                        >
                          + Add Entertainment Feature
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Safety & Security */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Safety Features
                      </label>
                      <div className="space-y-2">
                        {watchedValues.safetyFeatures?.map((feature, index) => (
                          <div key={index} className="flex gap-2">
                            <input
                              type="text"
                              value={feature}
                              onChange={(e) => {
                                const newFeatures = [...(watchedValues.safetyFeatures || [])];
                                newFeatures[index] = e.target.value;
                                setValue('safetyFeatures', newFeatures);
                              }}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., Smoke Detector, Fire Extinguisher, Safe, Emergency Exit"
                            />
                            <button
                              type="button"
                              onClick={() => removeArrayItem('safetyFeatures', index)}
                              className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addArrayItem('safetyFeatures', '')}
                          className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                        >
                          + Add Safety Feature
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Security Features
                      </label>
                      <div className="space-y-2">
                        {watchedValues.securityFeatures?.map((feature, index) => (
                          <div key={index} className="flex gap-2">
                            <input
                              type="text"
                              value={feature}
                              onChange={(e) => {
                                const newFeatures = [...(watchedValues.securityFeatures || [])];
                                newFeatures[index] = e.target.value;
                                setValue('securityFeatures', newFeatures);
                              }}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., 24/7 Security, CCTV, Key Card Access, Safe"
                            />
                            <button
                              type="button"
                              onClick={() => removeArrayItem('securityFeatures', index)}
                              className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addArrayItem('securityFeatures', '')}
                          className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                        >
                          + Add Security Feature
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Accessibility */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Accessibility Features
                    </label>
                    <div className="space-y-2">
                      {watchedValues.accessibilityFeatures?.map((feature, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="text"
                            value={feature}
                            onChange={(e) => {
                              const newFeatures = [...(watchedValues.accessibilityFeatures || [])];
                              newFeatures[index] = e.target.value;
                              setValue('accessibilityFeatures', newFeatures);
                            }}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., Wheelchair Ramp, Grab Bars, Wide Doorways, Lowered Counters"
                          />
                          <button
                            type="button"
                            onClick={() => removeArrayItem('accessibilityFeatures', index)}
                            className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addArrayItem('accessibilityFeatures', '')}
                        className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                      >
                        + Add Accessibility Feature
                      </button>
                    </div>
                  </div>

                  {/* Policies */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Check-in Time
                      </label>
                      <Controller
                        name="checkInTime"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="time"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Check-out Time
                      </label>
                      <Controller
                        name="checkOutTime"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="time"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        )}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cancellation Policy
                      </label>
                      <Controller
                        name="cancellationPolicy"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Policy</option>
                            <option value="Flexible">Flexible (Full refund 24h before)</option>
                            <option value="Moderate">Moderate (Full refund 5 days before)</option>
                            <option value="Strict">Strict (Full refund 7 days before)</option>
                            <option value="Non-refundable">Non-refundable</option>
                            <option value="Super Strict">Super Strict (30 days notice)</option>
                          </select>
                        )}
                      />
                    </div>
                  </div>

                  {/* Additional Policies */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Smoking Policy
                      </label>
                      <Controller
                        name="smokingPolicy"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Policy</option>
                            <option value="No Smoking">No Smoking</option>
                            <option value="Smoking Allowed">Smoking Allowed</option>
                            <option value="Designated Areas">Designated Areas Only</option>
                            <option value="Balcony Only">Balcony Only</option>
                            <option value="Outdoor Only">Outdoor Only</option>
                          </select>
                        )}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pet Policy
                      </label>
                      <Controller
                        name="petPolicy"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Policy</option>
                            <option value="No Pets">No Pets</option>
                            <option value="Pets Allowed">Pets Allowed</option>
                            <option value="Service Animals Only">Service Animals Only</option>
                            <option value="Small Pets Only">Small Pets Only</option>
                            <option value="Dogs Only">Dogs Only</option>
                            <option value="Cats Only">Cats Only</option>
                          </select>
                        )}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Party Policy
                      </label>
                      <Controller
                        name="partyPolicy"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Policy</option>
                            <option value="No Parties">No Parties</option>
                            <option value="Quiet Hours">Quiet Hours</option>
                            <option value="Events Allowed">Events Allowed</option>
                            <option value="Family-Friendly Only">Family-Friendly Only</option>
                            <option value="Small Gatherings">Small Gatherings OK</option>
                            <option value="Business Events">Business Events Only</option>
                          </select>
                        )}
                      />
                    </div>
                  </div>

                  {/* House Rules */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      House Rules
                    </label>
                    <div className="space-y-2">
                      {watchedValues.houseRules?.map((rule, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="text"
                            value={rule}
                            onChange={(e) => {
                              const newRules = [...(watchedValues.houseRules || [])];
                              newRules[index] = e.target.value;
                              setValue('houseRules', newRules);
                            }}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., No shoes inside, Quiet after 10 PM, No smoking, Respect neighbors"
                          />
                          <button
                            type="button"
                            onClick={() => removeArrayItem('houseRules', index)}
                            className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addArrayItem('houseRules', '')}
                        className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                      >
                        + Add House Rule
                      </button>
                    </div>
                  </div>

                  {/* Local Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nearby Attractions
                      </label>
                      <div className="space-y-2">
                        {watchedValues.nearbyAttractions?.map((attraction, index) => (
                          <div key={index} className="flex gap-2">
                            <input
                              type="text"
                              value={attraction}
                              onChange={(e) => {
                                const newAttractions = [...(watchedValues.nearbyAttractions || [])];
                                newAttractions[index] = e.target.value;
                                setValue('nearbyAttractions', newAttractions);
                              }}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., Beach 5 min walk, Downtown 10 min drive, Museum 15 min walk"
                            />
                            <button
                              type="button"
                              onClick={() => removeArrayItem('nearbyAttractions', index)}
                              className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addArrayItem('nearbyAttractions', '')}
                          className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                        >
                          + Add Attraction
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Transportation Options
                      </label>
                      <div className="space-y-2">
                        {watchedValues.transportation?.map((option, index) => (
                          <div key={index} className="flex gap-2">
                            <input
                              type="text"
                              value={option}
                              onChange={(e) => {
                                const newOptions = [...(watchedValues.transportation || [])];
                                newOptions[index] = e.target.value;
                                setValue('transportation', newOptions);
                              }}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., Free parking, Airport shuttle, Bus stop nearby, Train station"
                            />
                            <button
                              type="button"
                              onClick={() => removeArrayItem('transportation', index)}
                              className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addArrayItem('transportation', '')}
                          className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                        >
                          + Add Transportation Option
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* SEO & Marketing */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Meta Title
                      </label>
                      <Controller
                        name="metaTitle"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="text"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="SEO title for search engines (50-60 characters)"
                          />
                        )}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Keywords
                      </label>
                      <div className="space-y-2">
                        {watchedValues.keywords?.map((keyword, index) => (
                          <div key={index} className="flex gap-2">
                            <input
                              type="text"
                              value={keyword}
                              onChange={(e) => {
                                const newKeywords = [...(watchedValues.keywords || [])];
                                newKeywords[index] = e.target.value;
                                setValue('keywords', newKeywords);
                              }}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., luxury hotel, mountain view, premium amenities, romantic getaway"
                            />
                            <button
                              type="button"
                              onClick={() => removeArrayItem('keywords', index)}
                              className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addArrayItem('keywords', '')}
                          className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                        >
                          + Add Keyword
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meta Description
                    </label>
                    <Controller
                      name="metaDescription"
                      control={control}
                      render={({ field }) => (
                        <textarea
                          {...field}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="SEO description for search engines (150-160 characters)"
                        />
                      )}
                    />
                  </div>

                  {/* Features Arrays */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Room Features
                      </label>
                      <div className="space-y-2">
                        {watchedValues.roomFeatures?.map((feature, index) => (
                          <div key={index} className="flex gap-2">
                            <input
                              type="text"
                              value={feature}
                              onChange={(e) => {
                                const newFeatures = [...(watchedValues.roomFeatures || [])];
                                newFeatures[index] = e.target.value;
                                setValue('roomFeatures', newFeatures);
                              }}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., Mountain View, Balcony, Premium Bedding, Work Desk"
                            />
                            <button
                              type="button"
                              onClick={() => removeArrayItem('roomFeatures', index)}
                              className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addArrayItem('roomFeatures', '')}
                          className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                        >
                          + Add Feature
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Amenities
                      </label>
                      <div className="space-y-2">
                        {watchedValues.bathroomFeatures?.map((feature, index) => (
                          <div key={index} className="flex gap-2">
                            <input
                              type="text"
                              value={feature}
                              onChange={(e) => {
                                const newFeatures = [...(watchedValues.bathroomFeatures || [])];
                                newFeatures[index] = e.target.value;
                                setValue('bathroomFeatures', newFeatures);
                              }}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., Free WiFi, Air Conditioning, Heating, TV"
                            />
                            <button
                              type="button"
                              onClick={() => removeArrayItem('bathroomFeatures', index)}
                              className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addArrayItem('bathroomFeatures', '')}
                          className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-gray-500 hover:border-gray-400 hover:text-gray-700"
                        >
                          + Add Amenity
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Boolean Toggles */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center">
                      <Controller
                        name="wifi"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        WiFi Available
                      </label>
                    </div>

                    <div className="flex items-center">
                      <Controller
                        name="airConditioning"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Air Conditioning
                      </label>
                    </div>

                    <div className="flex items-center">
                      <Controller
                        name="isWheelchairAccessible"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Wheelchair Accessible
                      </label>
                    </div>
                  </div>

                  {/* Additional Boolean Toggles */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center">
                      <Controller
                        name="hasElevator"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Elevator Access
                      </label>
                    </div>

                    <div className="flex items-center">
                      <Controller
                        name="hasKitchen"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Kitchen Available
                      </label>
                    </div>

                    <div className="flex items-center">
                      <Controller
                        name="diningArea"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Dining Area
                      </label>
                    </div>
                  </div>

                  {/* More Boolean Toggles */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center">
                      <Controller
                        name="workspace"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Workspace Available
                      </label>
                    </div>

                    <div className="flex items-center">
                      <Controller
                        name="heating"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Heating Available
                      </label>
                    </div>

                    <div className="flex items-center">
                      <Controller
                        name="earlyCheckIn"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Early Check-in
                      </label>
                    </div>
                  </div>

                  {/* Final Boolean Toggles */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center">
                      <Controller
                        name="lateCheckOut"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Late Check-out
                      </label>
                    </div>

                    <div className="flex items-center">
                      <Controller
                        name="instantBookable"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Instant Bookable
                      </label>
                    </div>

                    <div className="flex items-center">
                      <Controller
                        name="requiresApproval"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Requires Approval
                      </label>
                    </div>
                  </div>

                  {/* Marketing & Status */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center">
                      <Controller
                        name="featured"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Featured Room
                      </label>
                    </div>

                    <div className="flex items-center">
                      <Controller
                        name="popular"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Popular Room
                      </label>
                    </div>

                    <div className="flex items-center">
                      <Controller
                        name="isPublished"
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="checkbox"
                            checked={field.value}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        )}
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Published
                      </label>
                    </div>
                  </div>

                  {/* Sort Order */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Sort Order
                    </label>
                    <Controller
                      name="sortOrder"
                      control={control}
                      render={({ field }) => (
                        <input
                          {...field}
                          type="number"
                          min="0"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="0"
                        />
                      )}
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="flex justify-end gap-3 pt-6 border-t">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      {loading ? 'Saving...' : (editingCategory ? 'Update' : 'Create')}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </AdminLayout>
  );
}
