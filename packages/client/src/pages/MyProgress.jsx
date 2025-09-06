import React, { useState, useEffect } from 'react';
import { gamificationApi } from '../services/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const MyProgress = () => {
  const [pointsData, setPointsData] = useState({ total: 0, history: [] });
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchProgressData();
  }, []);

  const fetchProgressData = async () => {
    try {
      setLoading(true);
      const [pointsResponse, badgesResponse] = await Promise.all([
        gamificationApi.getMyPoints(),
        gamificationApi.getMyBadges(),
      ]);

      setPointsData(pointsResponse.data);
      setBadges(badgesResponse.data.badges || []);
    } catch (err) {
      setError('Failed to fetch progress data');
      console.error('Error fetching progress:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = date => {
    return new Date(date).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getSourceIcon = source => {
    const icons = {
      submission: '🎯',
      bonus: '🎁',
      admin: '👑',
    };
    return icons[source] || '💰';
  };

  const getSourceLabel = source => {
    const labels = {
      submission: 'Challenge Completion',
      bonus: 'Bonus/Badge Award',
      admin: 'Admin Award',
    };
    return labels[source] || source;
  };

  const getCategoryStats = () => {
    const stats = {};
    pointsData.history?.forEach(transaction => {
      if (transaction.source === 'submission' && transaction.meta?.templateId) {
        // We'd need to get template data to show category stats
        // For now, we'll show basic stats
      }
    });
    return stats;
  };

  const getRecentAchievements = () => {
    return pointsData.history?.slice(0, 5) || [];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your progress...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Error Loading Progress
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={fetchProgressData}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            📊 My Progress
          </h1>
          <p className="text-xl text-gray-600">
            Track your environmental impact and achievements
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <div className="p-6 text-center">
              <div className="text-4xl mb-2">🌟</div>
              <div className="text-3xl font-bold text-green-600 mb-1">
                {pointsData.total}
              </div>
              <div className="text-gray-600">Total Eco Points</div>
            </div>
          </Card>

          <Card>
            <div className="p-6 text-center">
              <div className="text-4xl mb-2">🏆</div>
              <div className="text-3xl font-bold text-blue-600 mb-1">
                {badges.length}
              </div>
              <div className="text-gray-600">Badges Earned</div>
            </div>
          </Card>

          <Card>
            <div className="p-6 text-center">
              <div className="text-4xl mb-2">🎯</div>
              <div className="text-3xl font-bold text-purple-600 mb-1">
                {pointsData.history?.filter(h => h.source === 'submission')
                  .length || 0}
              </div>
              <div className="text-gray-600">Challenges Completed</div>
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: '📊' },
              { id: 'badges', label: 'Badges', icon: '🏆' },
              { id: 'history', label: 'History', icon: '📜' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Achievements */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  🎉 Recent Achievements
                </h3>
                {getRecentAchievements().length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <div className="text-4xl mb-2">🎯</div>
                    <p>No achievements yet. Start taking challenges!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {getRecentAchievements().map((achievement, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">
                            {getSourceIcon(achievement.source)}
                          </span>
                          <div>
                            <div className="font-medium text-gray-900">
                              {getSourceLabel(achievement.source)}
                            </div>
                            <div className="text-sm text-gray-500">
                              {formatDate(achievement.createdAt)}
                            </div>
                          </div>
                        </div>
                        <div className="text-lg font-semibold text-green-600">
                          +{achievement.points}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            {/* Progress Chart Placeholder */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  📈 Progress Over Time
                </h3>
                <div className="text-center py-12 text-gray-500">
                  <div className="text-4xl mb-2">📊</div>
                  <p>Progress chart coming soon!</p>
                  <p className="text-sm mt-2">
                    Your total points:{' '}
                    <span className="font-semibold text-green-600">
                      {pointsData.total}
                    </span>
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'badges' && (
          <div>
            {badges.length === 0 ? (
              <Card>
                <div className="p-12 text-center">
                  <div className="text-6xl mb-4">🏆</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No badges yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Complete challenges and maintain streaks to earn your first
                    badge!
                  </p>
                  <Button
                    onClick={() => (window.location.href = '/challenges')}
                  >
                    Explore Challenges
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {badges.map((badge, index) => (
                  <Card
                    key={index}
                    className="hover:shadow-lg transition-shadow"
                  >
                    <div className="p-6 text-center">
                      <div className="text-4xl mb-4">{badge.icon || '🏆'}</div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {badge.name}
                      </h3>
                      <p className="text-gray-600 text-sm mb-4">
                        {badge.description}
                      </p>
                      <div className="text-xs text-gray-500">
                        Earned on {formatDate(badge.earnedAt)}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                📜 Points History
              </h3>
              {pointsData.history?.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">📜</div>
                  <p>No history yet. Start completing challenges!</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Activity
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Points
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {pointsData.history?.map((transaction, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <span className="text-2xl mr-3">
                                {getSourceIcon(transaction.source)}
                              </span>
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {getSourceLabel(transaction.source)}
                                </div>
                                {transaction.meta?.type === 'badge_awarded' && (
                                  <div className="text-sm text-gray-500">
                                    Badge: {transaction.meta.badgeName}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`text-sm font-semibold ${
                                transaction.points > 0
                                  ? 'text-green-600'
                                  : 'text-gray-600'
                              }`}
                            >
                              {transaction.points > 0 ? '+' : ''}
                              {transaction.points}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(transaction.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default MyProgress;
