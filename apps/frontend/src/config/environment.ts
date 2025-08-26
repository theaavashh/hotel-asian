// Environment Configuration
export const config = {
  api: {
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
    timeout: 10000,
  },
  app: {
    name: 'Hotel Booking System',
    version: '1.0.0',
  },
} as const;

// Helper function to get full API URL
export const getApiUrl = (endpoint: string): string => {
  return `${config.api.baseURL}${endpoint}`;
};

// Helper function to get image URL
export const getImageUrl = (imagePath: string): string => {
  return `${config.api.baseURL.replace('/api', '')}${imagePath}`;
};
