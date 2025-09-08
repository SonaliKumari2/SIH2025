import { useState, useEffect } from 'react';
import { apiClient, gamificationApi } from '../services/api';
import useAuthStore from '../stores/authStore';

const useGamificationData = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [gamificationData, setGamificationData] = useState({
    ecoPoints: {
      total: 0,
      recent: [],
    },
    xp: 0,
    level: 1,
    xpForNextLevel: 100,
    currentStreak: 0,
    longestStreak: 0,
    badges: [],
    loading: true,
    error: null,
  });

  const fetchGamificationData = async () => {
    if (!isAuthenticated) return;

    try {
      setGamificationData(prev => ({ ...prev, loading: true, error: null }));

      // Fetch EcoPoints and XP data in parallel
      const [pointsResponse, dashboardResponse] = await Promise.all([
        gamificationApi.getMyPoints(),
        apiClient.get('/dashboard/stats'),
      ]);

      // Get user's current XP data from auth store or fetch it
      const userRole = user?.role;
      let gamificationInfo = {
        xp: user?.xp || 0,
        level: user?.level || 1,
        xpForNextLevel: 100,
        currentStreak: user?.currentStreak || 0,
        longestStreak: user?.longestStreak || 0,
      };

      // Try to get more detailed gamification data from dashboard if student
      if (userRole === 'student') {
        try {
          const studentDashboard = await apiClient.get('/dashboard/student');
          if (studentDashboard.data.data.gamification) {
            gamificationInfo = {
              ...gamificationInfo,
              ...studentDashboard.data.data.gamification,
            };
          }
        } catch (err) {
          console.warn('Could not fetch detailed gamification data:', err);
        }
      }

      setGamificationData(prev => ({
        ...prev,
        ecoPoints: {
          total: pointsResponse.data.total || 0,
          recent: pointsResponse.data.history?.slice(0, 5) || [],
        },
        ...gamificationInfo,
        loading: false,
        error: null,
      }));
    } catch (error) {
      console.error('Failed to fetch gamification data:', error);
      setGamificationData(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to load gamification data',
      }));
    }
  };

  // Calculate XP boost progress (example: based on daily streak)
  const getXPBoostProgress = () => {
    const { currentStreak } = gamificationData;
    // XP boost increases with streak: every 3 days = 10% boost, max 50%
    const boostPercentage = Math.min(Math.floor(currentStreak / 3) * 10, 50);
    const progressToNextBoost = currentStreak % 3;
    const progressPercentage = (progressToNextBoost / 3) * 100;

    return {
      currentBoost: boostPercentage,
      progressPercentage,
      daysToNextBoost: 3 - progressToNextBoost,
    };
  };

  // Calculate level progress
  const getLevelProgress = () => {
    const { xp, level, xpForNextLevel } = gamificationData;
    const currentLevelXP = Math.pow(level - 1, 2) * 100;
    const nextLevelXP = Math.pow(level, 2) * 100;
    const progressInLevel = xp - currentLevelXP;
    const xpNeededForLevel = nextLevelXP - currentLevelXP;
    const progressPercentage = Math.min(
      (progressInLevel / xpNeededForLevel) * 100,
      100
    );

    return {
      progressPercentage,
      currentLevelXP: progressInLevel,
      xpNeededForLevel,
      xpToNext: xpForNextLevel,
    };
  };

  useEffect(() => {
    fetchGamificationData();

    // Set up periodic refresh every 5 minutes
    const interval = setInterval(fetchGamificationData, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [isAuthenticated, user]);

  return {
    ...gamificationData,
    refetch: fetchGamificationData,
    xpBoost: getXPBoostProgress(),
    levelProgress: getLevelProgress(),
  };
};

export default useGamificationData;

