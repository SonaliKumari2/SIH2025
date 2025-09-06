import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '../services/api';

const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      setUser: user => {
        set({ user, isAuthenticated: !!user, error: null });
      },

      setLoading: isLoading => {
        set({ isLoading });
      },

      setError: error => {
        set({ error });
      },

      clearError: () => {
        set({ error: null });
      },

      // Login action
      login: async (email, password) => {
        set({ isLoading: true, error: null });

        try {
          console.log('Attempting login...');
          const response = await apiClient.post('/auth/login', {
            email,
            password,
          });

          console.log('Login response:', response.data);
          console.log('Cookies after login:', document.cookie);

          const { user } = response.data;
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          return { success: true, user };
        } catch (error) {
          const errorMessage = error.response?.data?.message || 'Login failed';
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: errorMessage,
          });
          return { success: false, error: errorMessage };
        }
      },

      // Register action
      register: async userData => {
        set({ isLoading: true, error: null });

        try {
          const response = await apiClient.post('/auth/register', userData);
          const { user } = response.data;

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          return { success: true, user };
        } catch (error) {
          let errorMessage = 'Registration failed';

          if (error.response?.data?.message) {
            errorMessage = error.response.data.message;

            // If there are validation details, show the first one
            if (
              error.response.data.details &&
              error.response.data.details.length > 0
            ) {
              errorMessage = error.response.data.details[0].message;
            }
          }

          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: errorMessage,
          });
          return { success: false, error: errorMessage };
        }
      },

      // Logout action
      logout: async () => {
        set({ isLoading: true });

        try {
          await apiClient.post('/auth/logout');
        } catch (error) {
          // Even if logout fails on server, clear local state
          console.error('Logout error:', error);
        } finally {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      // Check authentication status
      checkAuth: async () => {
        set({ isLoading: true });

        try {
          console.log('Checking authentication...');
          const response = await apiClient.get('/auth/me');
          console.log('Auth check response:', response.data);
          const { user } = response.data;

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          return { success: true, user };
        } catch (error) {
          console.log(
            'Auth check failed:',
            error.response?.status,
            error.response?.data
          );
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
          return { success: false };
        }
      },

      // Join school action
      joinSchool: async inviteCode => {
        set({ isLoading: true, error: null });

        try {
          const response = await apiClient.post('/schools/join', {
            inviteCode,
          });

          const { user, school } = response.data;
          set({
            user,
            isLoading: false,
            error: null,
          });

          return { success: true, user, school };
        } catch (error) {
          const errorMessage =
            error.response?.data?.message || 'Failed to join school';
          set({
            isLoading: false,
            error: errorMessage,
          });
          return { success: false, error: errorMessage };
        }
      },

      // Helper methods
      isAdmin: () => {
        const { user } = get();
        return user?.role === 'admin';
      },

      isTeacher: () => {
        const { user } = get();
        return user?.role === 'teacher' || user?.role === 'admin';
      },

      isStudent: () => {
        const { user } = get();
        return user?.role === 'student';
      },

      hasSchool: () => {
        const { user } = get();
        return !!user?.schoolId;
      },

      // Reset store
      reset: () => {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      },
    }),
    {
      name: 'auth-storage',
      partialize: state => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
