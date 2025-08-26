'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast, { Toaster } from 'react-hot-toast';

// Validation schema
const bannerSchema = yup.object({
  title: yup.string().optional(),
  subtitle: yup.string().optional(),
  isActive: yup.boolean().default(true),
}).required();

type BannerFormData = {
  title?: string;
  subtitle?: string;
  isActive: boolean;
};

export interface BannerFormProps {
  className?: string;
  onBannerSubmit?: (bannerData: BannerFormData & { images: File[] }) => void;
  apiEndpoint?: string;
  initialData?: Partial<BannerFormData> & { id?: string };
  mode?: 'create' | 'edit';
}

export const BannerForm: React.FC<BannerFormProps> = ({ 
  className = '',
  onBannerSubmit,
  apiEndpoint = 'http://localhost:5000/api/admin/banners',
  initialData,
  mode = 'create'
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<BannerFormData>({
    resolver: yupResolver(bannerSchema),
    defaultValues: initialData || {
      title: '',
      subtitle: '',
      isActive: true,
    },
  });

  const addImage = (file: File) => {
    setImages([...images, file]);
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
          addImage(file);
        }
      });
    }
  };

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
      Array.from(e.dataTransfer.files).forEach(file => {
        if (file.type.startsWith('image/')) {
          addImage(file);
        }
      });
    }
  };

  const onSubmit = async (data: BannerFormData) => {
    setIsLoading(true);
    
    if (images.length === 0) {
      toast.error('Please select at least one image');
      setIsLoading(false);
      return;
    }
    
    console.log('Submitting banner:', data);
    console.log('Images to upload:', images);

    try {
      const url = mode === 'edit' && initialData?.id 
        ? `${apiEndpoint}/${initialData.id}` 
        : apiEndpoint;
      
      const method = mode === 'edit' ? 'PUT' : 'POST';
      
      // Create FormData for file upload
      const formData = new FormData();
      if (data.title) {
        formData.append('title', data.title);
      }
      if (data.subtitle) {
        formData.append('subtitle', data.subtitle);
      }
      formData.append('isActive', data.isActive.toString());
      
      // Append each image file
      images.forEach((file, index) => {
        formData.append('images', file);
      });
      
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.details || `HTTP ${response.status}: Failed to ${mode} banner`);
      }

      const responseData = await response.json();
      console.log('Banner saved successfully:', responseData);
      
      toast.success(`Banner ${mode === 'create' ? 'created' : 'updated'} successfully!`);
      
      if (onBannerSubmit) {
        onBannerSubmit({ ...data, images });
      }
      
      if (mode === 'create') {
        reset();
        setImages([]);
      }
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save banner';
      toast.error(errorMessage);
      console.error('Banner submission error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`max-w-4xl mx-auto p-6 ${className}`}>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
      
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            {mode === 'create' ? 'Create New Banner' : 'Edit Banner'}
          </h2>
          <p className="mt-2 text-gray-600">
            {mode === 'create' ? 'Add a new promotional banner for your hotel' : 'Update the existing banner'}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Hero Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Hero Title
              </label>
              <input
                {...register('title')}
                id="title"
                type="text"
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 ${
                  errors.title ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g., HOTEL ASIAN (optional)"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            {/* Hero Subtitle */}
            <div>
              <label htmlFor="subtitle" className="block text-sm font-medium text-gray-700 mb-1">
                Hero Subtitle
              </label>
              <textarea
                {...register('subtitle')}
                id="subtitle"
                rows={3}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 ${
                  errors.subtitle ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g., Experience luxury, comfort, and unforgettable moments at our world-class resort (optional)"
              />
              {errors.subtitle && (
                <p className="mt-1 text-sm text-red-600">{errors.subtitle.message}</p>
              )}
            </div>
          </div>

          {/* Multiple Images Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Hero Header Images *
            </label>
            
            {/* Drag & Drop Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                dragActive ? 'border-purple-400 bg-purple-50' : 'border-gray-300'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-sm text-gray-600 mb-3">
                {dragActive ? 'Drop images here' : 'Drag and drop images here, or click to select'}
              </p>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                id="banner-images-upload"
              />
              <label
                htmlFor="banner-images-upload"
                className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors cursor-pointer"
              >
                Choose Images
              </label>
            </div>

            {/* Image Preview List */}
            {images.length > 0 && (
              <div className="mt-4 space-y-3">
                <h4 className="text-sm font-medium text-gray-700">Selected Images ({images.length})</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {images.map((image, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                        title="Remove image"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                      <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                        {index + 1}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-2 text-sm text-gray-500">
              Add multiple header images for your hero section. The first image will be the main background image displayed on the homepage.
            </p>
          </div>

          {/* Is Active */}
          <div className="flex items-center">
            <input
              {...register('isActive')}
              id="isActive"
              type="checkbox"
              className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
            />
            <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900">
              Active Banner (will be displayed to users)
            </label>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={() => {
                reset();
                setImages([]);
              }}
              className="px-6 py-3 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={isLoading || images.length === 0}
              className="px-6 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving...' : mode === 'create' ? 'Create Banner' : 'Update Banner'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
