'use client';

import React, { useState, useEffect } from 'react';
import { RoomSelection, RoomCategory, ApiResponse } from './room-selection';

// This is an example wrapper that shows how to integrate the RoomSelection component
// with your API service. You can copy this pattern to your frontend app.
export interface RoomSelectionWrapperProps {
  className?: string;
  apiService: {
    getRoomCategories: () => Promise<ApiResponse<RoomCategory[]>>;
  };
  onRoomSelect?: (category: RoomCategory) => void;
}

export const RoomSelectionWrapper: React.FC<RoomSelectionWrapperProps> = ({ 
  className,
  apiService,
  onRoomSelect
}) => {
  const [roomCategories, setRoomCategories] = useState<RoomCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRoomCategories();
  }, []);

  const fetchRoomCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getRoomCategories();
      if (response.success) {
        // Filter only published and active room categories
        const publishedCategories = response.data.filter(
          category => category.isPublished && category.isActive
        );
        setRoomCategories(publishedCategories);
      } else {
        setError('Failed to fetch room categories');
      }
    } catch (err) {
      // console.error('Error fetching room categories:', err);
      setError('Failed to load room categories');
    } finally {
      setLoading(false);
    }
  };

  const handleRoomSelect = (category: RoomCategory) => {
    if (onRoomSelect) {
      onRoomSelect(category);
    } else {
      // Default behavior - you can customize this
      // console.log('Selected room category:', category);
      // You could navigate to a room details page, open a modal, etc.
    }
  };

  return (
    <RoomSelection
      className={className}
      roomCategories={roomCategories}
      loading={loading}
      error={error}
      onRetry={fetchRoomCategories}
      onRoomSelect={handleRoomSelect}
    />
  );
};


