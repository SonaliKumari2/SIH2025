import { useQuery, useMutation, useQueryClient } from 'react-query';
import { apiClient } from '../services/api';

/**
 * Hook to fetch all badges with unlock status for current user
 */
export const useBadges = () => {
  return useQuery(
    ['badges'],
    async () => {
      const response = await apiClient.get('/badges');
      return response.data.data;
    },
    {
      staleTime: 60 * 1000, // 1 minute
      cacheTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: true,
    }
  );
};

/**
 * Hook to fetch only unlocked badges for current user
 */
export const useUnlockedBadges = () => {
  return useQuery(
    ['badges', 'unlocked'],
    async () => {
      const response = await apiClient.get('/badges/unlocked');
      return response.data.data;
    },
    {
      staleTime: 30 * 1000, // 30 seconds
      cacheTime: 2 * 60 * 1000, // 2 minutes
      refetchOnWindowFocus: true,
    }
  );
};

/**
 * Hook to manually check badges for current user
 */
export const useCheckBadges = () => {
  const queryClient = useQueryClient();

  return useMutation(
    async context => {
      const response = await apiClient.post(
        `/badges/check/${context.studentId || 'me'}`,
        {
          context,
        }
      );
      return response.data.data;
    },
    {
      onSuccess: data => {
        // Invalidate badge queries to refetch updated data
        queryClient.invalidateQueries(['badges']);
        queryClient.invalidateQueries(['ranks', 'me']); // Also update ranks page data

        return data;
      },
    }
  );
};

/**
 * Hook to fetch specific badge details
 */
export const useBadgeDetails = badgeId => {
  return useQuery(
    ['badges', 'details', badgeId],
    async () => {
      const response = await apiClient.get(`/badges/${badgeId}`);
      return response.data.data;
    },
    {
      enabled: !!badgeId,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    }
  );
};

/**
 * Hook to fetch badges by category
 */
export const useBadgesByCategory = category => {
  return useQuery(
    ['badges', 'category', category],
    async () => {
      const response = await apiClient.get(`/badges/categories/${category}`);
      return response.data.data;
    },
    {
      enabled: !!category,
      staleTime: 2 * 60 * 1000, // 2 minutes
      cacheTime: 5 * 60 * 1000, // 5 minutes
    }
  );
};

/**
 * Hook to fetch recent badge unlocks leaderboard
 */
export const useBadgeLeaderboard = (limit = 10) => {
  return useQuery(
    ['badges', 'leaderboard', limit],
    async () => {
      const response = await apiClient.get(
        `/badges/leaderboard/recent?limit=${limit}`
      );
      return response.data.data;
    },
    {
      staleTime: 60 * 1000, // 1 minute
      cacheTime: 5 * 60 * 1000, // 5 minutes
    }
  );
};

/**
 * Hook to fetch badge statistics (for teachers/admins)
 */
export const useBadgeStats = () => {
  return useQuery(
    ['badges', 'stats'],
    async () => {
      const response = await apiClient.get('/badges/stats/overview');
      return response.data.data;
    },
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    }
  );
};

/**
 * Utility functions for badge cache management
 */
export const useBadgeUtils = () => {
  const queryClient = useQueryClient();

  return {
    invalidateBadges: () => {
      queryClient.invalidateQueries(['badges']);
    },
    invalidateUnlockedBadges: () => {
      queryClient.invalidateQueries(['badges', 'unlocked']);
    },
    invalidateBadgeLeaderboard: () => {
      queryClient.invalidateQueries(['badges', 'leaderboard']);
    },
    refetchBadges: () => {
      queryClient.refetchQueries(['badges']);
    },
    // Optimistically update badge unlock status
    optimisticUnlockBadge: (badgeId, unlockedAt = new Date()) => {
      queryClient.setQueryData(['badges'], oldData => {
        if (!oldData) return oldData;

        return {
          ...oldData,
          badges: oldData.badges.map(badge =>
            badge._id === badgeId
              ? { ...badge, isUnlocked: true, unlockedAt }
              : badge
          ),
          unlockedCount: oldData.unlockedCount + 1,
          lockedCount: oldData.lockedCount - 1,
        };
      });
    },
  };
};
