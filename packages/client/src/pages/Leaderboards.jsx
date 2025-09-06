import { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { apiClient } from '../services/api';
import Card from '../components/ui/Card';
import SectionHeader from '../components/ui/SectionHeader';
import useAuthStore from '../stores/authStore';

const Leaderboards = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('users');
  const [timeWindow, setTimeWindow] = useState('weekly');
  const [scope, setScope] = useState('global');

  // Fetch user leaderboard
  const {
    data: userLeaderboard,
    isLoading: userLoading,
    error: userError,
    refetch: refetchUsers,
  } = useQuery(
    ['leaderboard', 'users', scope, timeWindow],
    async () => {
      const response = await apiClient.get(
        `/leaderboards/users?scope=${scope}&window=${timeWindow}`
      );
      return response.data;
    },
    {
      enabled: activeTab === 'users',
      refetchInterval: 60000, // Refetch every minute
    }
  );

  // Fetch school leaderboard
  const {
    data: schoolLeaderboard,
    isLoading: schoolLoading,
    error: schoolError,
    refetch: refetchSchools,
  } = useQuery(
    ['leaderboard', 'schools', timeWindow],
    async () => {
      const response = await apiClient.get(
        `/leaderboards/schools?window=${timeWindow}`
      );
      return response.data;
    },
    {
      enabled: activeTab === 'schools',
      refetchInterval: 60000, // Refetch every minute
    }
  );

  const handleExportCSV = async type => {
    try {
      const endpoint =
        type === 'users'
          ? `/leaderboards/users?scope=${scope}&window=${timeWindow}&format=csv`
          : `/leaderboards/schools?window=${timeWindow}&format=csv`;

      const response = await apiClient.get(endpoint, {
        responseType: 'blob',
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}-leaderboard-${timeWindow}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export CSV. You need teacher/admin permissions.');
    }
  };

  const getRankChangeIndicator = rankInfo => {
    if (!rankInfo || rankInfo.rankDiff === null) return null;

    if (rankInfo.rankDiff > 0) {
      return (
        <span className="text-green-600 text-sm font-medium">
          ↑ +{rankInfo.rankDiff}
        </span>
      );
    } else if (rankInfo.rankDiff < 0) {
      return (
        <span className="text-red-600 text-sm font-medium">
          ↓ {rankInfo.rankDiff}
        </span>
      );
    } else {
      return <span className="text-gray-600 text-sm font-medium">→ 0</span>;
    }
  };

  const UserLeaderboardTable = ({ data }) => {
    const currentUser = data?.data?.leaderboard?.find(
      u => u.userId === user?._id
    );
    const userRankInfo = data?.data?.metadata?.userRankInfo;

    return (
      <div className="space-y-4">
        {/* User's current position */}
        {currentUser && (
          <Card className="bg-blue-50 border-blue-200">
            <div className="p-4">
              <h3 className="font-semibold text-blue-900 mb-2">
                Your Position
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold text-blue-700">
                    #{currentUser.rank}
                  </span>
                  <span className="ml-2 text-blue-600">
                    {currentUser.totalPoints} points
                  </span>
                </div>
                {userRankInfo && (
                  <div className="text-right">
                    <div className="text-sm text-gray-600">
                      vs last {timeWindow.replace('-', ' ')}
                    </div>
                    {getRankChangeIndicator(userRankInfo)}
                  </div>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Leaderboard table */}
        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    School
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Points
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Activities
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data?.data?.leaderboard?.map((user, index) => (
                  <tr
                    key={user.userId}
                    className={`${
                      user.userId === currentUser?.userId
                        ? 'bg-blue-50'
                        : index < 3
                          ? 'bg-yellow-50'
                          : ''
                    }`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-lg font-bold text-gray-900">
                          #{user.rank}
                        </span>
                        {index < 3 && (
                          <span className="ml-2">
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {user.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {user.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.schoolName || 'No School'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-lg font-semibold text-green-600">
                        {user.totalPoints}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.transactionCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  };

  const SchoolLeaderboardTable = ({ data }) => {
    const userSchoolRank = data?.data?.metadata?.userSchoolRank;

    return (
      <div className="space-y-4">
        {/* User's school position */}
        {userSchoolRank && (
          <Card className="bg-green-50 border-green-200">
            <div className="p-4">
              <h3 className="font-semibold text-green-900 mb-2">
                Your School's Position
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold text-green-700">
                    #{userSchoolRank.rank}
                  </span>
                  <span className="ml-2 text-green-600">
                    {userSchoolRank.schoolName}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-sm text-green-600">
                    {userSchoolRank.totalPoints} points
                  </div>
                  <div className="text-xs text-gray-600">
                    {userSchoolRank.activeStudentCount} active students
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* School leaderboard table */}
        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    School
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Points
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Active Students
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg Points/Student
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data?.data?.leaderboard?.map((school, index) => (
                  <tr
                    key={school.schoolId}
                    className={`${
                      school.schoolId === userSchoolRank?.schoolId
                        ? 'bg-green-50'
                        : index < 3
                          ? 'bg-yellow-50'
                          : ''
                    }`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-lg font-bold text-gray-900">
                          #{school.rank}
                        </span>
                        {index < 3 && (
                          <span className="ml-2">
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {school.schoolName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {school.city}, {school.state}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-lg font-semibold text-green-600">
                        {school.totalPoints}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {school.activeStudentCount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {Math.round(school.averagePointsPerStudent * 100) / 100}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="Leaderboards"
          subtitle="See how you and your school rank among environmental champions"
        />

        {/* Controls */}
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            {/* Tab Selection */}
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'users'
                    ? 'bg-white text-blue-700 shadow'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Users
              </button>
              <button
                onClick={() => setActiveTab('schools')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'schools'
                    ? 'bg-white text-blue-700 shadow'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Schools
              </button>
            </div>

            {/* Time Window Selection */}
            <select
              value={timeWindow}
              onChange={e => setTimeWindow(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="weekly">This Week</option>
              <option value="monthly">This Month</option>
              <option value="all-time">All Time</option>
            </select>

            {/* Scope Selection (only for users) */}
            {activeTab === 'users' && user?.schoolId && (
              <select
                value={scope}
                onChange={e => setScope(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="global">Global</option>
                <option value="school">My School</option>
              </select>
            )}

            {/* Export Button (for teachers) */}
            {user && ['teacher', 'admin'].includes(user.role) && (
              <button
                onClick={() => handleExportCSV(activeTab)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Export CSV
              </button>
            )}

            {/* Refresh Button */}
            <button
              onClick={() => {
                if (activeTab === 'users') {
                  refetchUsers();
                } else {
                  refetchSchools();
                }
              }}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'users' && (
            <>
              {userLoading && (
                <Card>
                  <div className="p-8 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">
                      Loading user leaderboard...
                    </p>
                  </div>
                </Card>
              )}

              {userError && (
                <Card className="border-red-200 bg-red-50">
                  <div className="p-6 text-center">
                    <p className="text-red-600">
                      Failed to load user leaderboard: {userError.message}
                    </p>
                  </div>
                </Card>
              )}

              {userLeaderboard && !userLoading && (
                <UserLeaderboardTable data={userLeaderboard} />
              )}

              {userLeaderboard &&
                userLeaderboard.data.leaderboard.length === 0 && (
                  <Card>
                    <div className="p-8 text-center">
                      <p className="text-gray-600">
                        No users found for the selected period.
                      </p>
                    </div>
                  </Card>
                )}
            </>
          )}

          {activeTab === 'schools' && (
            <>
              {schoolLoading && (
                <Card>
                  <div className="p-8 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">
                      Loading school leaderboard...
                    </p>
                  </div>
                </Card>
              )}

              {schoolError && (
                <Card className="border-red-200 bg-red-50">
                  <div className="p-6 text-center">
                    <p className="text-red-600">
                      Failed to load school leaderboard: {schoolError.message}
                    </p>
                  </div>
                </Card>
              )}

              {schoolLeaderboard && !schoolLoading && (
                <SchoolLeaderboardTable data={schoolLeaderboard} />
              )}

              {schoolLeaderboard &&
                schoolLeaderboard.data.leaderboard.length === 0 && (
                  <Card>
                    <div className="p-8 text-center">
                      <p className="text-gray-600">
                        No schools found for the selected period.
                      </p>
                    </div>
                  </Card>
                )}
            </>
          )}
        </div>

        {/* Metadata */}
        {(userLeaderboard || schoolLeaderboard) && (
          <div className="mt-8 text-center text-sm text-gray-500">
            Last updated:{' '}
            {new Date(
              (activeTab === 'users'
                ? userLeaderboard?.data?.metadata?.generatedAt
                : schoolLeaderboard?.data?.metadata?.generatedAt) || Date.now()
            ).toLocaleString()}
            {' • '}
            Data is cached for 60 seconds
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboards;
