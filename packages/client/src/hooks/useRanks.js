import { useQuery, useMutation, useQueryClient } from 'react-query';
import { apiClient } from '../services/api';

/**
 * Hook to fetch all ranks
 */
export const useRanks = () => {
  return useQuery(
    ['ranks'],
    async () => {
      const response = await apiClient.get('/ranks');
      return response.data.data;
    },
    {
      staleTime: 60 * 1000, // 1 minute
      cacheTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    }
  );
};

/**
 * Hook to fetch user's rank status and progress
 */
export const useMyRankStatus = () => {
  return useQuery(
    ['ranks', 'me'],
    async () => {
      const response = await apiClient.get('/ranks/users/me/ranks');
      return response.data.data;
    },
    {
      staleTime: 30 * 1000, // 30 seconds
      cacheTime: 2 * 60 * 1000, // 2 minutes
      refetchOnWindowFocus: true, // Refresh when window gains focus
    }
  );
};

/**
 * Hook to preview XP changes
 */
export const usePreviewXP = () => {
  const queryClient = useQueryClient();

  return useMutation(
    async upcomingXP => {
      const response = await apiClient.post('/ranks/users/me/preview-xp', {
        upcomingXP,
      });
      return response.data.data;
    },
    {
      onSuccess: () => {
        // Optionally invalidate rank queries if needed
        queryClient.invalidateQueries(['ranks', 'me']);
      },
    }
  );
};

/**
 * Hook to fetch rank leaderboard
 */
export const useRankLeaderboard = (options = {}) => {
  const { limit = 10, schoolId } = options;

  return useQuery(
    ['ranks', 'leaderboard', { limit, schoolId }],
    async () => {
      const params = new URLSearchParams();
      if (limit) params.append('limit', limit.toString());
      if (schoolId) params.append('schoolId', schoolId);

      const response = await apiClient.get(`/ranks/leaderboard/top?${params}`);
      return response.data.data;
    },
    {
      staleTime: 2 * 60 * 1000, // 2 minutes
      cacheTime: 5 * 60 * 1000, // 5 minutes
      enabled: true,
    }
  );
};

/**
 * Hook to fetch specific rank details
 */
export const useRankDetails = rankCode => {
  return useQuery(
    ['ranks', 'details', rankCode],
    async () => {
      const response = await apiClient.get(`/ranks/${rankCode}`);
      return response.data.data;
    },
    {
      enabled: !!rankCode,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    }
  );
};

/**
 * Utility function to invalidate rank-related queries
 */
export const useInvalidateRanks = () => {
  const queryClient = useQueryClient();

  return {
    invalidateMyRankStatus: () => {
      queryClient.invalidateQueries(['ranks', 'me']);
    },
    invalidateAllRanks: () => {
      queryClient.invalidateQueries(['ranks']);
    },
    invalidateLeaderboard: () => {
      queryClient.invalidateQueries(['ranks', 'leaderboard']);
    },
    refetchMyRankStatus: () => {
      queryClient.refetchQueries(['ranks', 'me']);
    },
  };
};
