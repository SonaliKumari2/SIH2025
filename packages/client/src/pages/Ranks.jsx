import React, { useState, useEffect } from 'react';
import { useMyRankStatus } from '../hooks/useRanks';
import { useBadges, useBadgeUtils } from '../hooks/useBadges';
import RankCard from '../components/ranks/RankCard';
import BadgeCard from '../components/ranks/BadgeCard';
import XPInfoTooltip from '../components/ui/XPInfoTooltip';
import ConfettiAnimation from '../components/ui/ConfettiAnimation';
import BadgeDetailModal from '../components/ui/BadgeDetailModal';
import { useToast } from '../components/ui/Toast';

const Ranks = () => {
  const {
    data: rankData,
    isLoading: rankLoading,
    error: rankError,
    refetch: refetchRanks,
  } = useMyRankStatus();
  const {
    data: badgeData,
    isLoading: badgeLoading,
    error: badgeError,
    refetch: refetchBadges,
  } = useBadges();
  const badgeUtils = useBadgeUtils();

  const [activeTab, setActiveTab] = useState('ranks');
  const [badgeFilter, setBadgeFilter] = useState('all');
  const [showLevelUpAnimation, setShowLevelUpAnimation] = useState(false);
  const [showBadgeConfetti, setShowBadgeConfetti] = useState(false);
  const [recentlyUnlockedBadges, setRecentlyUnlockedBadges] = useState([]);
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const toast = useToast();

  const isLoading = rankLoading || badgeLoading;
  const error = rankError || badgeError;

  // Level up animation effect
  useEffect(() => {
    if (rankData?.levelProgress?.currentLevel > 1) {
      // This would be triggered by real-time updates when XP changes
      // For now, we'll just show it on first load if user is above level 1
    }
  }, [rankData?.levelProgress?.currentLevel]);

  const triggerLevelUpAnimation = () => {
    setShowLevelUpAnimation(true);
    setTimeout(() => setShowLevelUpAnimation(false), 3000);

    toast.success(
      `🎉 Level Up! You are now Level ${rankData?.levelProgress?.currentLevel} - ${rankData?.currentRank?.name}!`,
      { title: 'Congratulations!' }
    );
  };

  const getFilteredBadges = () => {
    if (!badgeData?.badges) return [];

    switch (badgeFilter) {
      case 'unlocked':
        return badgeData.badges.filter(badge => badge.isUnlocked);
      case 'locked':
        return badgeData.badges.filter(badge => !badge.isUnlocked);
      default:
        return badgeData.badges;
    }
  };

  const getBadgeFilterCounts = () => {
    if (!badgeData) return { all: 0, unlocked: 0, locked: 0 };

    return {
      all: badgeData.count || 0,
      unlocked: badgeData.unlockedCount || 0,
      locked: badgeData.lockedCount || 0,
    };
  };

  // Handle badge unlock animations
  const handleBadgeUnlock = badge => {
    setRecentlyUnlockedBadges(prev => [...prev, badge._id]);
    setShowBadgeConfetti(true);

    // Show confetti animation and toast
    toast.success(
      `🎉 Congratulations! You unlocked the "${badge.title}" badge!`,
      {
        title: 'New Badge Unlocked!',
        duration: 5000,
      }
    );

    // Remove from recently unlocked after animation
    setTimeout(() => {
      setRecentlyUnlockedBadges(prev => prev.filter(id => id !== badge._id));
    }, 3000);
  };

  const handleConfettiComplete = () => {
    setShowBadgeConfetti(false);
  };

  // Handle badge detail modal
  const handleLockedBadgeClick = badge => {
    setSelectedBadge(badge);
    setShowBadgeModal(true);
  };

  const handleCloseBadgeModal = () => {
    setShowBadgeModal(false);
    setSelectedBadge(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-6"></div>
          <p className="text-xl text-gray-700 font-medium">
            Loading your ranks and badges...
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Calculating your environmental impact! 🌱
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="text-red-500 text-6xl mb-6">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Oops! Something went wrong
          </h2>
          <p className="text-gray-600 mb-6">
            {error.message || 'Failed to load rank data'}
          </p>
          <button
            onClick={() => {
              refetchRanks();
              refetchBadges();
            }}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const filteredBadges = getFilteredBadges();
  const badgeCounts = getBadgeFilterCounts();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-4">
            🏆 Ranks & Badges
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
            Track your environmental journey through our rank system. Earn XP,
            unlock ranks, and collect badges!
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-2">
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveTab('ranks')}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === 'ranks'
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                🎯 Rank Progress
              </button>
              <button
                onClick={() => setActiveTab('badges')}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === 'badges'
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                🏅 Badge Collection
              </button>
            </div>
          </div>
        </div>

        {/* Current Status Bar */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-200">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            {/* XP and Level Info */}
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {rankData?.currentXP?.toLocaleString() || 0}
                </div>
                <div className="text-sm text-gray-600 flex items-center">
                  XP
                  <XPInfoTooltip />
                </div>
              </div>

              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">
                  {rankData?.currentLevel || 1}
                </div>
                <div className="text-sm text-gray-600">Level</div>
              </div>

              <div className="text-center">
                <div className="text-2xl">
                  {rankData?.currentRank?.icon || '🌱'}
                </div>
                <div className="text-sm font-medium text-gray-800">
                  {rankData?.currentRank?.name || 'Seedling'}
                </div>
              </div>
            </div>

            {/* Progress to Next Rank */}
            {rankData?.nextRank && (
              <div className="flex-1 max-w-md">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Progress to {rankData.nextRank.name}</span>
                  <span>
                    {rankData.xpToNextRank?.toLocaleString()} XP needed
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-1000 ease-out"
                    style={{
                      width: `${Math.min(rankData.rankProgress?.percentage || 0, 100)}%`,
                    }}
                  >
                    <div className="h-full rounded-full bg-white bg-opacity-30 animate-pulse"></div>
                  </div>
                </div>
                <div className="text-xs text-gray-500 mt-1 text-center">
                  {Math.round(rankData.rankProgress?.percentage || 0)}% complete
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'ranks' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Left Column - Ranks */}
            <div className="xl:col-span-2">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  🎯 Rank Tiers
                </h2>

                <div className="space-y-4">
                  {rankData?.ranks?.map(rank => (
                    <RankCard
                      key={rank._id}
                      rank={rank}
                      isUnlocked={rank.isUnlocked}
                      isCurrent={rank.code === rankData?.currentRank?.code}
                      xpToUnlock={rank.xpToUnlock}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column - Rank Progress Summary */}
            <div>
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Progress Summary
                </h3>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Current Rank</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">
                        {rankData?.currentRank?.icon}
                      </span>
                      <span className="font-medium">
                        {rankData?.currentRank?.name}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total XP</span>
                    <span className="font-bold text-blue-600">
                      {rankData?.currentXP?.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Current Level</span>
                    <span className="font-bold text-green-600">
                      {rankData?.currentLevel}
                    </span>
                  </div>

                  {rankData?.nextRank && (
                    <div className="pt-4 border-t">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600">Next Rank</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">
                            {rankData.nextRank.icon}
                          </span>
                          <span className="font-medium">
                            {rankData.nextRank.name}
                          </span>
                        </div>
                      </div>
                      <div className="text-sm text-gray-500">
                        {rankData.xpToNextRank?.toLocaleString()} XP needed
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'badges' && (
          <div className="max-w-6xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                  🏅 Badge Collection
                </h2>
                <div className="text-sm text-gray-500">
                  {badgeCounts.unlocked} of {badgeCounts.all} unlocked
                </div>
              </div>

              {/* Badge Filter Tabs */}
              <div className="flex space-x-1 mb-6 bg-gray-100 rounded-lg p-1">
                {[
                  { key: 'all', label: 'All', count: badgeCounts.all },
                  {
                    key: 'unlocked',
                    label: 'Unlocked',
                    count: badgeCounts.unlocked,
                  },
                  { key: 'locked', label: 'Locked', count: badgeCounts.locked },
                ].map(filter => (
                  <button
                    key={filter.key}
                    onClick={() => setBadgeFilter(filter.key)}
                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                      badgeFilter === filter.key
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {filter.label} ({filter.count})
                  </button>
                ))}
              </div>

              {/* Badge Info Tooltip */}
              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-start space-x-3">
                  <div className="text-blue-500 text-xl">💡</div>
                  <div>
                    <h4 className="font-medium text-blue-900 mb-1">
                      How Badges Work
                    </h4>
                    <p className="text-sm text-blue-800">
                      Badges are rewards for completing milestones. Some unlock
                      automatically when you hit XP thresholds, others when you
                      complete special tasks like maintaining streaks or
                      receiving outstanding ratings.
                    </p>
                  </div>
                </div>
              </div>

              {/* Badges Grid */}
              {filteredBadges.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredBadges.map(badge => (
                    <BadgeCard
                      key={badge._id}
                      badge={badge}
                      isUnlocked={badge.isUnlocked}
                      unlockedAt={badge.unlockedAt}
                      showUnlockAnimation={recentlyUnlockedBadges.includes(
                        badge._id
                      )}
                      onLockedClick={handleLockedBadgeClick}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">
                    {badgeFilter === 'unlocked'
                      ? '🔓'
                      : badgeFilter === 'locked'
                        ? '🔒'
                        : '🏅'}
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {badgeFilter === 'unlocked' && 'No badges unlocked yet'}
                    {badgeFilter === 'locked' && 'All badges unlocked!'}
                    {badgeFilter === 'all' && 'No badges available'}
                  </h3>
                  <p className="text-gray-600">
                    {badgeFilter === 'unlocked' &&
                      'Complete environmental actions to earn your first badge!'}
                    {badgeFilter === 'locked' &&
                      'Congratulations on unlocking all available badges!'}
                    {badgeFilter === 'all' &&
                      'Badges will appear here as you progress.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Level Up Animation */}
        {showLevelUpAnimation && (
          <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
            <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-8 py-4 rounded-xl shadow-2xl animate-bounce">
              <div className="text-center">
                <div className="text-4xl mb-2">🎉</div>
                <div className="text-xl font-bold">Level Up!</div>
                <div className="text-sm">Level {rankData?.currentLevel}</div>
              </div>
            </div>

            {/* Confetti Effect */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="absolute animate-ping"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 2}s`,
                  }}
                >
                  🎊
                </div>
              ))}
            </div>
          </div>
        )}

        <ConfettiAnimation
          show={showBadgeConfetti}
          onComplete={handleConfettiComplete}
        />

        {/* Badge Detail Modal */}
        <BadgeDetailModal
          badge={selectedBadge}
          isOpen={showBadgeModal}
          onClose={handleCloseBadgeModal}
        />
      </div>
    </div>
  );
};

export default Ranks;
