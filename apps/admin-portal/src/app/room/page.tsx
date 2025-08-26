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
  Loader2,
  Home,
  Settings,
  Wifi,
  Car,
  Tv,
  Snowflake,
  Coffee,
  Utensils,
  Shield,
  Mountain,
  Waves,
  Building,
  Bath,
  ShowerHead,
  DoorOpen,
  Monitor,
  Sofa,
  TreePine
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import toast, { Toaster } from 'react-hot-toast';
import { Breadcrumbs } from '../../components/Breadcrumbs';

interface RoomCategory {
  id: string;
  title: string;
  description: string;
  numberOfBeds: number;
  squareFeet: number;
}

interface RoomImage {
  id: string;
  url: string;
  alt: string;
  category: string;
  order: number;
}

interface Room {
  id: string;
  roomNumber: string;
  name: string;
  description: string;
  roomCategoryId: string;
  capacity: number;
  price: number;
  discount?: number;
  isAvailable: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  images: RoomImage[];
  roomCategory: RoomCategory;
  amenities?: string[];
}

interface RoomFormData {
  roomNumber: string;
  name: string;
  description: string;
  roomCategoryId: string;
  capacity: number;
  price: number;
  discount: number;
  images: File[];
  imageCategories: string[];
  amenities: string[];
}

const API_BASE_URL = 'http://localhost:5000/api';

const IMAGE_CATEGORIES = [
  'Bed',
  'Bathroom',
  'Living Area',
  'Kitchen',
  'Balcony',
  'Entrance',
  'View',
  'Amenities',
  'Other'
];

const ROOM_AMENITIES = [
  'Kitchen',
  'Dedicated workspace',
  'TV',
  'Air conditioning',
  'Hair dryer',
  'Wifi',
  'Free parking on premises',
  'Elevator',
  'Luggage dropoff allowed',
  'Refrigerator',
  'Microwave',
  'Coffee maker',
  'Iron',
  'Safe',
  'Balcony',
  'Garden view',
  'Mountain view',
  'Ocean view',
  'City view',
  'Private bathroom',
  'Bathtub',
  'Shower',
  'Towels',
  'Bed linens',
  'Extra pillows and blankets',
  'Closet',
  'Desk',
  'Dining area',
  'Living room',
  'Terrace'
];

export default function RoomPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<RoomFormData>({
    roomNumber: '',
    name: '',
    description: '',
    roomCategoryId: '',
    capacity: 1,
    price: 0,
    discount: 0,
    images: [],
    imageCategories: [],
    amenities: []
  });
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [selectedImageCategories, setSelectedImageCategories] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  // Fetch data on component mount
  useEffect(() => {
    fetchRooms();
    fetchCategories();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/rooms`);
      const result = await response.json();
      
      if (result.success) {
        setRooms(result.data);
      } else {
        toast.error('Failed to fetch rooms');
      }
    } catch (error) {
      console.error('Error fetching rooms:', error);
      toast.error('Failed to fetch rooms');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/room-categories`);
      const result = await response.json();
      
      if (result.success) {
        setCategories(result.data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleInputChange = (field: keyof RoomFormData, value: any) => {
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

      // Set default categories for new images
      const newCategories = files.map(() => 'Bed'); // Default to 'Bed'
      setSelectedImageCategories(prev => [...prev, ...newCategories]);
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
    setSelectedImageCategories(prev => prev.filter((_, i) => i !== index));
  };

  const updateImageCategory = (index: number, category: string) => {
    const newCategories = [...selectedImageCategories];
    newCategories[index] = category;
    setSelectedImageCategories(newCategories);
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) 
        ? prev.filter(a => a !== amenity)
        : [...prev, amenity]
    );
  };

  const getAmenityIcon = (amenity: string) => {
    const iconMap: { [key: string]: any } = {
      'Kitchen': Utensils,
      'Dedicated workspace': Monitor,
      'TV': Tv,
      'Air conditioning': Snowflake,
      'Hair dryer': Bath,
      'Wifi': Wifi,
      'Free parking on premises': Car,
      'Elevator': Building,
      'Luggage dropoff allowed': DoorOpen,
      'Refrigerator': Snowflake,
      'Microwave': Utensils,
      'Coffee maker': Coffee,
      'Iron': Shield,
      'Safe': Shield,
      'Balcony': TreePine,
      'Garden view': TreePine,
      'Mountain view': Mountain,
      'Ocean view': Waves,
      'City view': Building,
      'Private bathroom': Bath,
      'Bathtub': Bath,
      'Shower': ShowerHead,
      'Towels': Bath,
      'Bed linens': Bed,
      'Extra pillows and blankets': Bed,
      'Closet': DoorOpen,
      'Desk': Monitor,
      'Dining area': Utensils,
      'Living room': Sofa,
      'Terrace': TreePine
    };
    return iconMap[amenity] || Utensils;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.roomNumber.trim()) {
      toast.error('Room number is required');
      return;
    }

    if (!formData.roomCategoryId) {
      toast.error('Room category is required');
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
      uploadFormData.append('roomNumber', formData.roomNumber);
      uploadFormData.append('name', formData.name);
      uploadFormData.append('description', formData.description);
      uploadFormData.append('roomCategoryId', formData.roomCategoryId);
      uploadFormData.append('capacity', formData.capacity.toString());
      uploadFormData.append('price', formData.price.toString());
      uploadFormData.append('discount', formData.discount.toString());
      
             // Append images with their categories
       formData.images.forEach((image, index) => {
         uploadFormData.append('images', image);
         uploadFormData.append('imageCategories', selectedImageCategories[index] || 'Other');
       });

       // Append amenities as JSON string
       if (selectedAmenities.length > 0) {
         uploadFormData.append('amenities', JSON.stringify(selectedAmenities));
       }

      const url = editingRoom 
        ? `${API_BASE_URL}/rooms/${editingRoom.id}`
        : `${API_BASE_URL}/rooms`;
      
      const method = editingRoom ? 'PUT' : 'POST';
      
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
        toast.success(editingRoom ? 'Room updated successfully!' : 'Room added successfully!');
        closeModal();
        fetchRooms(); // Refresh the list
      } else {
        toast.error(result.error || 'Operation failed');
      }
    } catch (error) {
      console.error('Error saving room:', error);
      toast.error('Failed to save room');
    } finally {
      setLoading(false);
    }
  };

  const openModal = () => {
    setIsModalOpen(true);
    setEditingRoom(null);
    resetForm();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingRoom(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      roomNumber: '',
      name: '',
      description: '',
      roomCategoryId: '',
      capacity: 1,
      price: 0,
      discount: 0,
      images: [],
      imageCategories: [],
      amenities: []
    });
    setImagePreviews([]);
    setSelectedImageCategories([]);
    setSelectedAmenities([]);
  };

  const editRoom = (room: Room) => {
    setEditingRoom(room);
    setFormData({
      roomNumber: room.roomNumber,
      name: room.name,
      description: room.description,
      roomCategoryId: room.roomCategoryId,
      capacity: room.capacity,
      price: room.price,
      discount: room.discount || 0,
      images: [],
      imageCategories: [],
      amenities: room.amenities || []
    });
    setImagePreviews(room.images.map(img => img.url));
    setSelectedImageCategories(room.images.map(img => img.category));
    setSelectedAmenities(room.amenities || []);
    setIsModalOpen(true);
  };

  const deleteRoom = async (id: string) => {
    if (!confirm('Are you sure you want to delete this room?')) {
      return;
    }

    try {
      setLoading(true);
      
      const token = localStorage.getItem('adminToken');
      if (!token) {
        toast.error('Authentication required');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/rooms/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success('Room deleted successfully!');
        fetchRooms(); // Refresh the list
      } else {
        toast.error(result.error || 'Failed to delete room');
      }
    } catch (error) {
      console.error('Error deleting room:', error);
      toast.error('Failed to delete room');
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
                    label: 'Rooms',
                    href: '/room',
                    icon: Settings,
                  },
                ]}
              />
              
              <h1 className="text-3xl font-bold text-gray-900 mt-4">Room Management</h1>
              <p className="text-gray-600 mt-2">Manage hotel rooms and their specifications</p>
            </div>
            <button
              onClick={openModal}
              className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Room
            </button>
          </div>
        </div>

        {/* Rooms List */}
        <div className="bg-white h-[calc(90vh-120px)] rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Existing Rooms</h3>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading rooms...</p>
            </div>
          ) : rooms.length === 0 ? (
            <div className="p-12 text-center">
              <Bed className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No rooms yet</h3>
              <p className="text-gray-600 mb-4">Start by adding your first room</p>
              <button
                onClick={openModal}
                className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add First Room
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {rooms.map((room) => (
                <div key={room.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        {/* Room Image */}
                        {room.images.length > 0 && room.images[0] && (
                          <img
                            src={`${API_BASE_URL}${room.images[0].url}`}
                            alt={room.images[0].alt || 'Room image'}
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                        )}
                        
                        {/* Room Details */}
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h4 className="text-lg font-semibold text-gray-900">
                              {room.roomNumber} - {room.name}
                            </h4>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              room.isAvailable 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {room.isAvailable ? 'Available' : 'Occupied'}
                            </span>
                          </div>
                          
                          <p className="text-gray-600 mb-3 line-clamp-2">
                            {room.description}
                          </p>
                          
                          {/* Quick Stats */}
                          <div className="flex items-center space-x-6 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Bed className="w-4 h-4" />
                              <span>{room.roomCategory.numberOfBeds} bed{room.roomCategory.numberOfBeds !== 1 ? 's' : ''}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Ruler className="w-4 h-4" />
                              <span>{room.roomCategory.squareFeet} sq ft</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Eye className="w-4 h-4" />
                              <span>{room.capacity} person{room.capacity !== 1 ? 's' : ''}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <span className="font-medium text-green-600">
                                ${room.price}/night
                              </span>
                            </div>
                            {room.discount > 0 && (
                              <div className="flex items-center space-x-1">
                                <span className="text-red-600">
                                  -${room.discount} off
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Category */}
                          <div className="mt-3">
                            <span className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                              {room.roomCategory.title}
                            </span>
                          </div>

                          {/* Image Categories */}
                          {room.images.length > 0 && (
                            <div className="mt-3">
                              <div className="flex flex-wrap gap-2">
                                {room.images.slice(0, 5).map((image, index) => (
                                  <span
                                    key={index}
                                    className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs"
                                  >
                                    {image.category}
                                  </span>
                                ))}
                                {room.images.length > 5 && (
                                  <span className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                                    +{room.images.length - 5} more
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Room Amenities */}
                          {room.amenities && room.amenities.length > 0 && (
                            <div className="mt-3">
                              <h5 className="text-sm font-medium text-gray-700 mb-2">What this room offers:</h5>
                              <div className="grid grid-cols-2 gap-2">
                                {room.amenities.slice(0, 10).map((amenity, index) => {
                                  const Icon = getAmenityIcon(amenity);
                                  return (
                                    <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                                      <Icon className="w-4 h-4 text-gray-500" />
                                      <span>{amenity}</span>
                                    </div>
                                  );
                                })}
                                {room.amenities.length > 10 && (
                                  <div className="col-span-2">
                                    <button className="text-sm text-gray-500 hover:text-gray-700">
                                      Show all {room.amenities.length} amenities
                                    </button>
                                  </div>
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
                        onClick={() => editRoom(room)}
                        className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Edit Room"
                        disabled={loading}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteRoom(room.id)}
                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Room"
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

      {/* Modal for Add/Edit Room */}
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
                  {editingRoom ? 'Edit Room' : 'Add New Room'}
                </h2>
                <button
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700 transition-colors p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="h-[calc(98vh-140px)] flex flex-col">
                <div className="flex-1 overflow-y-auto p-6 pb-6">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Two Column Grid Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Left Column - Basic Information */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">Basic Information</h3>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Room Number *
                            </label>
                            <input
                              type="text"
                              value={formData.roomNumber}
                              onChange={(e) => handleInputChange('roomNumber', e.target.value)}
                              className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                              placeholder="e.g., 101"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Capacity
                            </label>
                            <input
                              type="number"
                              min="1"
                              value={formData.capacity}
                              onChange={(e) => handleInputChange('capacity', parseInt(e.target.value))}
                              className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Room Name
                          </label>
                          <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => handleInputChange('name', e.target.value)}
                            className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            placeholder="e.g., Deluxe Suite"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Room Category *
                          </label>
                          <select
                            value={formData.roomCategoryId}
                            onChange={(e) => handleInputChange('roomCategoryId', e.target.value)}
                            className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          >
                            <option value="">Select a category</option>
                            {categories.map((category) => (
                              <option key={category.id} value={category.id}>
                                {category.title} - {category.numberOfBeds} bed(s), {category.squareFeet} sq ft
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-medium text-gray-700">
                            Description
                          </label>
                          <textarea
                            value={formData.description}
                            onChange={(e) => handleInputChange('description', e.target.value)}
                            rows={3}
                            className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                            placeholder="Describe the room..."
                          />
                        </div>
                      </div>

                      {/* Right Column - Pricing & Images */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">Pricing & Images</h3>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Price per Night *
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={formData.price}
                              onChange={(e) => handleInputChange('price', parseFloat(e.target.value))}
                              className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                              placeholder="0.00"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                              Discount
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={formData.discount}
                              onChange={(e) => handleInputChange('discount', parseFloat(e.target.value))}
                              className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                              placeholder="0.00"
                            />
                          </div>
                        </div>

                        {/* Image Upload */}
                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-gray-700">
                            Room Images *
                          </label>
                          
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                            <p className="text-sm text-gray-600 mb-3">Upload multiple images with categories</p>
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

                          {/* Image Previews with Categories */}
                          {imagePreviews.length > 0 && (
                            <div className="space-y-4">
                              <h4 className="text-sm font-medium text-gray-700">Image Previews</h4>
                              <div className="grid grid-cols-2 gap-4">
                                {imagePreviews.map((preview, index) => (
                                  <div key={index} className="relative group">
                                    <img
                                      src={preview}
                                      alt={`Preview ${index + 1}`}
                                      className="w-full h-32 object-cover rounded-lg border border-gray-200"
                                    />
                                    
                                    {/* Category Selector */}
                                    <div className="absolute top-2 left-2">
                                      <select
                                        value={selectedImageCategories[index] || 'Bed'}
                                        onChange={(e) => updateImageCategory(index, e.target.value)}
                                        className="px-2 py-1 text-xs bg-white bg-opacity-90 rounded border border-gray-300 focus:outline-none focus:ring-1 focus:ring-purple-500"
                                      >
                                        {IMAGE_CATEGORIES.map((category) => (
                                          <option key={category} value={category}>
                                            {category}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    
                                    {/* Remove Button */}
                                    <button
                                      type="button"
                                      onClick={() => removeImage(index)}
                                      className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Amenities Section */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">Room Amenities</h3>
                        <p className="text-sm text-gray-600">Select the amenities available in this room</p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-60 overflow-y-auto p-4 border border-gray-200 rounded-lg">
                          {ROOM_AMENITIES.map((amenity) => {
                            const Icon = getAmenityIcon(amenity);
                            return (
                              <label key={amenity} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors">
                                <input
                                  type="checkbox"
                                  checked={selectedAmenities.includes(amenity)}
                                  onChange={() => toggleAmenity(amenity)}
                                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                />
                                <Icon className="w-4 h-4 text-gray-500" />
                                <span className="text-sm text-gray-700">{amenity}</span>
                              </label>
                            );
                          })}
                        </div>
                        
                        {selectedAmenities.length > 0 && (
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">{selectedAmenities.length}</span> amenities selected
                          </div>
                        )}
                      </div>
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
                          {editingRoom ? 'Update Room' : 'Add Room'}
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
    </AdminLayout>
  );
}
