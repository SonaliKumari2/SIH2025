import { NavLink } from 'react-router-dom';
import {
  HomeIcon,
  AcademicCapIcon,
  TrophyIcon,
  ChartBarIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  FireIcon,
  BoltIcon,
  ChartPieIcon,
  StarIcon,
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeSolid,
  AcademicCapIcon as AcademicCapSolid,
  TrophyIcon as TrophySolid,
  ChartBarIcon as ChartBarSolid,
  UserIcon as UserSolid,
  FireIcon as FireSolid,
  BoltIcon as BoltSolid,
  ChartPieIcon as ChartPieSolid,
  StarIcon as StarSolid,
} from '@heroicons/react/24/solid';
import useAuthStore from '../stores/authStore';
import useGamificationData from '../hooks/useGamificationData';

const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const { ecoPoints, xp, level, xpBoost, levelProgress, loading } =
    useGamificationData();

  const getNavigationItems = () => {
    const baseItems = [
      {
        name: 'Dashboard',
        path:
          user?.role === 'student'
            ? '/dashboard/student'
            : '/dashboard/teacher',
        icon: HomeIcon,
        activeIcon: HomeSolid,
      },
      {
        name: 'Learn',
        path: '/learn',
        icon: AcademicCapIcon,
        activeIcon: AcademicCapSolid,
      },
      {
        name: 'Challenges',
        path: '/challenges',
        icon: FireIcon,
        activeIcon: FireSolid,
      },
      {
        name: 'Ranks & Badges',
        path: '/ranks',
        icon: StarIcon,
        activeIcon: StarSolid,
      },
      {
        name: 'Leaderboard',
        path: '/leaderboards',
        icon: TrophyIcon,
        activeIcon: TrophySolid,
      },
    ];

    // Add My Progress only for students
    if (user?.role === 'student') {
      baseItems.splice(2, 0, {
        name: 'My Progress',
        path: '/my-progress',
        icon: ChartPieIcon,
        activeIcon: ChartPieSolid,
      });
    }

    // Add role-specific items
    if (user?.role === 'teacher' || user?.role === 'admin') {
      baseItems.push({
        name: 'Review Queue',
        path: '/teacher/review',
        icon: ChartBarIcon,
        activeIcon: ChartBarSolid,
      });
    }

    if (user?.role === 'admin') {
      baseItems.push({
        name: 'Admin Panel',
        path: '/admin',
        icon: ChartBarIcon,
        activeIcon: ChartBarSolid,
      });
    }

    return baseItems;
  };

  const navigationItems = getNavigationItems();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-gradient-to-br from-emerald-600 via-teal-600 to-green-700 shadow-2xl flex flex-col z-50">
      {/* Logo/Brand Section */}
      <div className="p-6 border-b border-emerald-500/30 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <span className="text-2xl">🌱</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">EcoQuest</h1>
            <p className="text-emerald-100 text-sm">Learn • Act • Impact</p>
          </div>
        </div>
      </div>

      {/* Scrollable Content Container */}
      <div className="flex-1 overflow-y-auto sidebar-scroll">
        {/* Navigation Section */}
        <nav className="px-4 py-6 space-y-2">
          {navigationItems.map(item => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm border border-white/20'
                    : 'text-emerald-100 hover:bg-white/10 hover:text-white hover:shadow-md'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <item.activeIcon className="w-6 h-6 mr-3 flex-shrink-0" />
                  ) : (
                    <item.icon className="w-6 h-6 mr-3 flex-shrink-0 group-hover:scale-110 transition-transform duration-200" />
                  )}
                  <span
                    className={`${isActive ? 'font-semibold' : ''} tracking-wide`}
                  >
                    {item.name}
                  </span>
                  {isActive && (
                    <div className="ml-auto w-2 h-2 bg-white rounded-full shadow-sm animate-pulse"></div>
                  )}
                </>
              )}
            </NavLink>
          ))}

          {/* Gamification Elements - Only for Students */}
          {user?.role === 'student' && (
            <div className="pt-6 mt-6 border-t border-emerald-500/30">
              {/* EcoPoints Section */}
              <div
                className="rounded-xl p-4 backdrop-blur-sm border border-white/20 hover:bg-white/15 transition-all duration-300 group cursor-pointer"
                style={{ backgroundColor: 'rgba(252, 255, 254, 0.15)' }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-emerald-100 text-sm font-medium">
                    EcoPoints
                  </span>
                  <span className="text-white font-bold group-hover:scale-110 transition-transform duration-200">
                    {loading ? '...' : ecoPoints.total.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-emerald-800/50 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-yellow-400 to-orange-400 h-2 rounded-full shadow-sm transition-all duration-500 group-hover:from-yellow-300 group-hover:to-orange-300"
                    style={{
                      width: `${Math.min(levelProgress.progressPercentage, 100)}%`,
                    }}
                  ></div>
                </div>
                <p className="text-emerald-200 text-xs mt-1">
                  {loading
                    ? 'Loading...'
                    : `${levelProgress.xpToNext} XP to Level ${level + 1}! 🚀`}
                </p>
              </div>

              {/* XP Boost Section */}
              <div
                className="mt-3 rounded-xl p-4 backdrop-blur-sm border border-blue-300/20 hover:bg-blue-500/10 transition-all duration-300 group cursor-pointer"
                style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <BoltIcon className="w-4 h-4 text-blue-200" />
                    <span className="text-blue-100 text-sm font-medium">
                      XP Boost
                    </span>
                  </div>
                  <span className="text-white font-bold group-hover:scale-110 transition-transform duration-200">
                    {loading ? '...' : `+${xpBoost.currentBoost}%`}
                  </span>
                </div>
                <div className="w-full bg-blue-800/50 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-400 to-cyan-400 h-2 rounded-full shadow-sm transition-all duration-500 group-hover:from-blue-300 group-hover:to-cyan-300"
                    style={{ width: `${xpBoost.progressPercentage}%` }}
                  ></div>
                </div>
                <p className="text-blue-200 text-xs mt-1">
                  {loading
                    ? 'Loading...'
                    : xpBoost.currentBoost < 50
                      ? `${xpBoost.daysToNextBoost} days to +${xpBoost.currentBoost + 10}% ⚡`
                      : 'Max boost reached! ⚡'}
                </p>
              </div>

              {/* Level & Achievement Badge */}
              <div
                className="mt-3 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl p-3 backdrop-blur-sm border border-purple-300/20"
                style={{ backgroundColor: 'rgba(252, 255, 254, 0.1)' }}
              >
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-bold">
                      {loading ? '?' : level}
                    </span>
                  </div>
                  <div>
                    <p className="text-white text-xs font-semibold">
                      Level {loading ? '...' : level} Eco Champion
                    </p>
                    <p className="text-purple-200 text-xs">
                      {loading
                        ? 'Loading...'
                        : `${xp.toLocaleString()} Total XP`}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </nav>
      </div>

      {/* User Profile Section - Fixed at bottom */}
      <div className="p-4 border-t border-emerald-500/30 flex-shrink-0">
        {/* User Info */}
        <div
          className="rounded-xl p-4 mb-3 backdrop-blur-sm border border-white/20 hover:bg-white/15 transition-all duration-200"
          style={{ backgroundColor: 'rgba(252, 255, 254, 0.15)' }}
        >
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-400 rounded-full flex items-center justify-center shadow-lg">
              <UserIcon className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm truncate">
                {user?.name || 'User'}
              </p>
              <p className="text-emerald-200 text-xs capitalize">
                {user?.role || 'Student'}{' '}
                {user?.role === 'student' &&
                  `• Level ${loading ? '...' : level} ⭐`}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <NavLink
            to="/profile"
            className="group flex items-center px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-white/10 hover:text-white rounded-lg transition-all duration-200"
          >
            <UserIcon className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform duration-200" />
            Profile Settings
          </NavLink>

          <button
            onClick={handleLogout}
            className="group w-full flex items-center px-4 py-2 text-sm font-medium text-emerald-100 hover:bg-red-500/20 hover:text-red-200 rounded-lg transition-all duration-200"
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform duration-200" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
