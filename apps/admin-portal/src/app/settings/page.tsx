'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Settings, 
  Building2, 
  Globe, 
  Facebook, 
  Instagram, 
  Twitter, 
  Linkedin, 
  Mail, 
  Phone, 
  MapPin, 
  Save,
  Upload,
  X,
  User,
  Shield,
  Clock,
  Image,
  CheckCircle,
  Plus,
  CreditCard
} from 'lucide-react';
import { Breadcrumbs } from '@repo/ui';
import toast, { Toaster } from 'react-hot-toast';
import AdminLayout from '../../components/AdminLayout';

interface CompanySettings {
  companyName: string;
  companyDescription: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  zipCode: string;
  facebook: string;
  instagram: string;
  workingHours: string;
  timezone: string;
  currency: string;
  logo?: string;
}

const tabs = [
  {
    id: 'company-info',
    title: 'Company Information',
    icon: Building2
  },
  {
    id: 'address-info',
    title: 'Address Information',
    icon: MapPin
  },
  {
    id: 'social-media',
    title: 'Social Media',
    icon: Globe
  }
];

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('company-info');
  
  const [settings, setSettings] = useState<CompanySettings>({
    companyName: 'Hotel Asian',
    companyDescription: 'Your premier destination for luxury accommodations and exceptional hospitality experiences.',
    email: 'info@hotelasian.com',
    phone: '+977-1-4XXXXXX',
    address: 'Thamel, Kathmandu',
    city: 'Kathmandu',
    country: 'Nepal',
    zipCode: '44600',
    facebook: 'https://facebook.com/hotelasian',
    instagram: 'https://instagram.com/hotelasian',
    workingHours: '24/7',
    timezone: 'Asia/Kathmandu',
    currency: 'NPR'
  });

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/');
      return;
    }

    // Load existing settings if available
    loadSettings();
  }, [router]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      if (!token) return;

             const response = await fetch('http://localhost:5000/api/admin/settings', {
         headers: {
           'Authorization': `Bearer ${token}`,
           'Content-Type': 'application/json',
         },
       });

             if (response.ok) {
         const data = await response.json();
         console.log('Loaded settings from database:', data); // Debug log
         console.log('Logo path in database:', data.logo); // Debug log
         console.log('Settings object:', JSON.stringify(data, null, 2)); // Debug log
         
         // The backend returns the settings directly, not wrapped in a 'settings' property
         setSettings(data);
       } else {
         console.error('Failed to load settings:', response.status, response.statusText);
         const errorData = await response.json().catch(() => ({}));
         console.error('Error response:', errorData);
       }
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof CompanySettings, value: string) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview('');
  };

  const handleSave = async () => {
    setSaving(true);
    
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        toast.error('Authentication required');
        return;
      }

      // Upload logo first if there's a new logo file
      let logoPath = settings.logo;
      if (logoFile) {
        try {
          // Create FormData for file upload
          const formData = new FormData();
          formData.append('logo', logoFile);

          const uploadResponse = await fetch('http://localhost:5000/api/admin/settings/upload-logo', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              // Don't set Content-Type for FormData, let browser set it
            },
            body: formData,
          });

          if (uploadResponse.ok) {
            const uploadResult = await uploadResponse.json();
            logoPath = uploadResult.logoPath;
            console.log('Logo uploaded successfully:', logoPath);
            
            // Clear the file state after successful upload
            setLogoFile(null);
            setLogoPreview('');
          } else {
            const errorData = await uploadResponse.json();
            console.error('Failed to upload logo:', errorData);
            toast.error(errorData.error || 'Failed to upload logo');
            return;
          }
        } catch (uploadError) {
          console.error('Error uploading logo:', uploadError);
          toast.error('Failed to upload logo');
          return;
        }
      }

      // Clean the data before sending - remove any null/undefined values
      const cleanSettings = Object.fromEntries(
        Object.entries({ ...settings, logo: logoPath }).filter(([_, value]) => value !== null && value !== undefined)
      );

      console.log('Saving settings:', cleanSettings); // Debug log
      console.log('Settings JSON:', JSON.stringify(cleanSettings, null, 2)); // Debug log

             const response = await fetch('http://localhost:5000/api/admin/settings', {
         method: 'PUT',
         headers: {
           'Authorization': `Bearer ${token}`,
           'Content-Type': 'application/json',
         },
         body: JSON.stringify(cleanSettings),
       });

      console.log('Response status:', response.status); // Debug log

             if (response.ok) {
         const result = await response.json();
         console.log('Success response:', result); // Debug log
         toast.success(result.message || 'Settings saved successfully!');
         // Update local state with the returned data
         if (result.data) {
           setSettings(result.data);
         }
       } else {
         const errorData = await response.json();
         console.log('Error response:', errorData); // Debug log
         toast.error(errorData.error || 'Failed to save settings');
       }
      
    } catch (error) {
      toast.error('Failed to save settings');
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSettings({
      companyName: 'Hotel Asian',
      companyDescription: 'Your premier destination for luxury accommodations and exceptional hospitality experiences.',
      email: 'info@hotelasian.com',
      phone: '+977-1-4XXXXXX',
      address: 'Thamel, Kathmandu',
      city: 'Kathmandu',
      country: 'Nepal',
      zipCode: '44600',
      facebook: 'https://facebook.com/hotelasian',
      instagram: 'https://instagram.com/hotelasian',
      workingHours: '24/7',
      timezone: 'Asia/Kathmandu',
      currency: 'NPR'
    });
    setLogoFile(null);
    setLogoPreview('');
    toast.success('Settings reset to default values');
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'company-info':
        return (
          <div className="space-y-8">
            {/* Company Information */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Company Information</h2>
              <p className="text-gray-600 mb-6">Update your company details and contact information.</p>
              
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div className="space-y-2">
                   <label className="block text-sm font-medium text-gray-700">
                     Company Name
                   </label>
                   <input
                     type="text"
                     value={settings.companyName}
                     onChange={(e) => handleInputChange('companyName', e.target.value)}
                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                     placeholder="Enter company name"
                   />
                 </div>
                 
                 <div className="md:col-span-2 space-y-2">
                   <label className="block text-sm font-medium text-gray-700">
                     Email
                   </label>
                   <input
                     type="email"
                     value={settings.email}
                     onChange={(e) => handleInputChange('email', e.target.value)}
                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                     placeholder="company@email.com"
                   />
                 </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={settings.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="+1-234-567-8900"
                  />
                </div>
                
                                 <div className="md:col-span-2 space-y-2">
                   <label className="block text-sm font-medium text-gray-700">
                     Company Description
                   </label>
                   <textarea
                     value={settings.companyDescription}
                     onChange={(e) => handleInputChange('companyDescription', e.target.value)}
                     rows={3}
                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                     placeholder="Brief description of your company"
                   />
                 </div>
               </div>
               
                               {/* Company Logo */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800">Company Logo</h3>
                  
                  <div className="flex gap-6">
                    {/* Upload Area */}
                    <div className="flex-1">
                                             {logoPreview ? (
                         <div className="space-y-3">
                           <h4 className="text-sm font-medium text-gray-700">New Logo Preview</h4>
                           <div className="relative">
                             <img
                               src={logoPreview}
                               alt="Logo preview"
                               className="w-full max-w-xs h-32 object-contain border-2 border-gray-200 rounded-lg"
                             />
                             <button
                               onClick={removeLogo}
                               className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                             >
                               <X className="w-4 h-4" />
                             </button>
                           </div>
                         </div>
                       ) : (
                         <div 
                           onClick={() => document.getElementById('logo-upload')?.click()}
                           className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center hover:border-gray-400 transition-colors cursor-pointer"
                         >
                           <div className="text-center">
                             <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                             <p className="text-sm text-gray-500">Click to upload logo</p>
                             <p className="text-xs text-gray-400">Recommended: 300x100px, PNG/JPG format</p>
                           </div>
                         </div>
                       )}
                      
                      {/* Hidden file input */}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                        id="logo-upload"
                      />
                      
                      {/* Upload button */}
                      <button
                        onClick={() => document.getElementById('logo-upload')?.click()}
                        className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors mt-3"
                      >
                        Choose File
                      </button>
                    </div>
                    
                                         {/* Preview Area - Right Side */}
                     <div className="flex-1">
                       <h4 className="text-sm font-medium text-gray-700 mb-3">Current Logo</h4>
                       {settings.logo && settings.logo.trim() !== '' ? (
                         <div className="relative">
                           <img
                             src={`http://localhost:5000${settings.logo}`}
                             alt="Current logo"
                             className="w-full h-32 object-contain border-2 border-gray-200 rounded-lg"
                             onError={(e) => {
                               console.error('Failed to load logo:', settings.logo);
                               // Show placeholder if image fails to load
                               e.currentTarget.style.display = 'none';
                               const parent = e.currentTarget.parentElement;
                               if (parent) {
                                 parent.innerHTML = `
                                   <div class="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                                     <div class="text-center text-gray-400">
                                       <svg class="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                         <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                       </svg>
                                       <p class="text-sm">Logo failed to load</p>
                                       <p class="text-xs text-gray-300">${settings.logo}</p>
                                     </div>
                                   </div>
                                 `;
                               }
                             }}
                           />
                           <div className="mt-2 text-xs text-gray-500 text-center">
                             Current: {settings.logo}
                           </div>
                         </div>
                       ) : (
                         <div className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                           <div className="text-center text-gray-400">
                             <Image className="w-8 h-8 mx-auto mb-2" />
                             <p className="text-sm">No logo uploaded</p>
                           </div>
                         </div>
                       )}
                     </div>
                  </div>
                </div>
            </div>

            {/* Business Settings */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Business Settings</h2>
              <p className="text-gray-600 mb-6">Configure your business operations and preferences.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Working Hours
                  </label>
                  <input
                    type="text"
                    value={settings.workingHours}
                    onChange={(e) => handleInputChange('workingHours', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="9 AM - 6 PM"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Timezone
                  </label>
                  <select
                    value={settings.timezone}
                    onChange={(e) => handleInputChange('timezone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Asia/Kathmandu">Asia/Kathmandu</option>
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">America/New_York</option>
                    <option value="Europe/London">Europe/London</option>
                    <option value="Asia/Tokyo">Asia/Tokyo</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Currency
                  </label>
                  <select
                    value={settings.currency}
                    onChange={(e) => handleInputChange('currency', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="NPR">NPR (Nepalese Rupee)</option>
                    <option value="USD">USD (US Dollar)</option>
                    <option value="EUR">EUR (Euro)</option>
                    <option value="GBP">GBP (British Pound)</option>
                    <option value="INR">INR (Indian Rupee)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );

      case 'address-info':
        return (
          <div className="space-y-8">
            {/* Address Information */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Address Information</h2>
              <p className="text-gray-600 mb-6">Update your billing details and address.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2 space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={settings.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter street address"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    City
                  </label>
                  <input
                    type="text"
                    value={settings.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter city"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Country
                  </label>
                  <input
                    type="text"
                    value={settings.country}
                    onChange={(e) => handleInputChange('country', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter country"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    ZIP/Postal Code
                  </label>
                  <input
                    type="text"
                    value={settings.zipCode}
                    onChange={(e) => handleInputChange('zipCode', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter ZIP code"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 'social-media':
        return (
          <div className="space-y-8">
            {/* Social Media Links */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Social Media & Links</h2>
              <p className="text-gray-600 mb-6">Connect your social media profiles and online presence.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 flex items-center">
                    <Facebook className="w-4 h-4 text-blue-600 mr-2" />
                    Facebook URL
                  </label>
                  <input
                    type="url"
                    value={settings.facebook}
                    onChange={(e) => handleInputChange('facebook', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://facebook.com/company"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 flex items-center">
                    <Instagram className="w-4 h-4 text-pink-600 mr-2" />
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={settings.instagram}
                    onChange={(e) => handleInputChange('instagram', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://instagram.com/company"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center">
        <div className="text-gray-600 text-xl">Loading settings...</div>
      </div>
    );
  }

  return (
    <AdminLayout>
      <Toaster position="top-right" />
      
      <div className="max-w-5xl mx-auto">
        {/* Breadcrumbs */}
        <div className="mb-6">
          <Breadcrumbs 
            items={[
              { label: 'Settings', icon: Settings }
            ]}
          />
        </div>

        {/* Header */}
        <div className="mb-4">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-2">Manage your account settings and preferences.</p>
        </div>

        {/* Tabs */}
        <div className=" mb-8">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-lg transition-colors duration-200 ${
                    isActive
                      ? 'border-b-2 border-black text-gray-900 '
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.title}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="px-4">
          {renderTabContent()}
          
          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={handleReset}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Discard
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
