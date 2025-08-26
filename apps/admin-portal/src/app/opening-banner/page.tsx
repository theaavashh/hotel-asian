'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { Upload, Eye, EyeOff, Save, RefreshCw } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

interface OpeningBanner {
  id?: string;
  imageUrl: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export default function OpeningBannerPage() {
  const [banner, setBanner] = useState<OpeningBanner>({
    imageUrl: '',
    isActive: false
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');

  useEffect(() => {
    fetchOpeningBanner();
  }, []);

  const fetchOpeningBanner = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('http://localhost:5000/api/admin/opening-banner', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.banner) {
          setBanner(data.banner);
          setImagePreview(data.banner.imageUrl);
        }
      }
    } catch (err) {
      console.error('Error fetching opening banner:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImagePreview(result);
        setBanner(prev => ({ ...prev, imageUrl: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleToggleActive = () => {
    setBanner(prev => ({ ...prev, isActive: !prev.isActive }));
  };

  const handleSave = async () => {
    if (!imagePreview) {
      toast.error('Please upload an image first');
      return;
    }

    try {
      setSaving(true);
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        throw new Error('No authentication token found');
      }

      const url = banner.id 
        ? `http://localhost:5000/api/admin/opening-banner/${banner.id}` 
        : 'http://localhost:5000/api/admin/opening-banner';
      
      const method = banner.id ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageUrl: imagePreview,
          isActive: banner.isActive
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.details || `HTTP ${response.status}: Failed to save banner`);
      }

      const responseData = await response.json();
      console.log('Opening banner saved successfully:', responseData);
      
      if (responseData.banner?.id) {
        setBanner(prev => ({ ...prev, id: responseData.banner.id }));
      }
      
      toast.success('Opening banner saved successfully!');
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save banner';
      toast.error(errorMessage);
      console.error('Banner submission error:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    fetchOpeningBanner();
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto p-6">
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
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Opening Banner Management</h1>
          <p className="mt-2 text-gray-600">
            Upload an image and control when the opening banner appears to users
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Left Side - Image Upload and Preview */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Banner Image</h2>
              
              {/* Image Upload */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Image *
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-sm text-gray-600 mb-3">Click to upload or drag and drop</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="banner-image-upload"
                  />
                  <label
                    htmlFor="banner-image-upload"
                    className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors cursor-pointer"
                  >
                    Choose Image
                  </label>
                </div>
              </div>

              {/* Image Preview */}
              {imagePreview && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preview
                  </label>
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Banner preview"
                      className="w-full h-48 object-cover rounded-lg border border-gray-200"
                    />
                    <button
                      onClick={() => {
                        setImagePreview('');
                        setBanner(prev => ({ ...prev, imageUrl: '' }));
                      }}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                      title="Remove image"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Side - Settings and Controls */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Banner Settings</h2>
              
              {/* Active Status Toggle */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Banner Status
                </label>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleToggleActive}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                      banner.isActive
                        ? 'bg-green-100 text-green-800 border border-green-300'
                        : 'bg-gray-100 text-gray-800 border border-gray-300'
                    }`}
                  >
                    {banner.isActive ? (
                      <>
                        <Eye className="w-4 h-4" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-4 h-4" />
                        <span>Inactive</span>
                      </>
                    )}
                  </button>
                  <span className="text-sm text-gray-500">
                    {banner.isActive 
                      ? 'Banner will be shown to users' 
                      : 'Banner will be hidden from users'
                    }
                  </span>
                </div>
              </div>

              {/* Banner Info */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-2">How it works:</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Upload an image for the opening banner</li>
                  <li>• Toggle the banner on/off as needed</li>
                  <li>• When active, users will see this banner on page load</li>
                  <li>• Perfect for promotions, announcements, or welcome messages</li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4">
                <button
                  onClick={handleReset}
                  className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
                <button
                  onClick={handleSave}
                  disabled={!imagePreview || saving}
                  className="flex items-center space-x-2 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Banner</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
