import { useState, useCallback, useEffect } from 'react';
import { apiService, type ApiResponse, type Banner } from '../services/api';

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

interface UseApiReturn<T> extends UseApiState<T> {
  execute: (...args: any[]) => Promise<void>;
  reset: () => void;
}

export function useApi<T>(
  apiMethod: (...args: any[]) => Promise<ApiResponse<T>>,
  initialData: T | null = null
): UseApiReturn<T> {
  const [state, setState] = useState<UseApiState<T>>({
    data: initialData,
    loading: false,
    error: null,
  });

  const execute = useCallback(
    async (...args: any[]) => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        const response = await apiMethod(...args);
        
        if (response.success) {
          setState(prev => ({ ...prev, data: response.data, loading: false }));
        } else {
          setState(prev => ({ 
            ...prev, 
            error: response.error?.message || 'Operation failed', 
            loading: false 
          }));
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
        setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      }
    },
    [apiMethod]
  );

  const reset = useCallback(() => {
    setState({
      data: initialData,
      loading: false,
      error: null,
    });
  }, [initialData]);

  return {
    ...state,
    execute,
    reset,
  };
}

// Specific hook for banners
export function useBanners() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Debug: Check if apiService is available
  console.log('useBanners: apiService available:', !!apiService);
  console.log('useBanners: apiService.getPublicBanners available:', !!(apiService && apiService.getPublicBanners));

  const fetchBanners = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('useBanners: Fetching banners...');
      
      if (!apiService) {
        throw new Error('API service not available');
      }
      
      const response = await apiService.getPublicBanners();
      console.log('useBanners: Response received:', response);
      
      if (response.success) {
        setBanners(response.data);
      } else {
        setError(response.error?.message || 'Failed to fetch banners');
      }
    } catch (err) {
      console.error('useBanners: Error fetching banners:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-execute on mount
  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  return {
    data: banners,
    loading,
    error,
    execute: fetchBanners,
    reset: () => {
      setBanners([]);
      setError(null);
      setLoading(false);
    }
  };
}

// Specific hook for user authentication
export function useAuth() {
  const [user, setUser] = useState(apiService.getUser());
  const [isAuthenticated, setIsAuthenticated] = useState(apiService.isAuthenticated());

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await apiService.login({ email, password });
      if (response.success) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, error: response.error?.message };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      return { success: false, error: errorMessage };
    }
  }, []);

  const logout = useCallback(async () => {
    await apiService.logout();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const register = useCallback(async (userData: any) => {
    try {
      const response = await apiService.register(userData);
      if (response.success) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, error: response.error?.message };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      return { success: false, error: errorMessage };
    }
  }, []);

  return {
    user,
    isAuthenticated,
    login,
    logout,
    register,
  };
}
