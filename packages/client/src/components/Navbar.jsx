import { Link } from 'react-router-dom';
import useAuthStore from '../stores/authStore';
import Button from './ui/Button';

const Navbar = ({ isMenuOpen, setIsMenuOpen, currentPath }) => {
  const { isAuthenticated, user, logout } = useAuthStore();

  const publicNavItems = [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About' },
    { path: '/features', label: 'Features' },
    { path: '/impact', label: 'Impact' },
    { path: '/contact', label: 'Contact' },
  ];

  const authenticatedNavItems = [
    { path: '/', label: 'Home' },
    { path: '/challenges', label: '🎯 Challenges' },
    { path: '/leaderboards', label: '🏆 Leaderboards' },
    { path: '/my-progress', label: '📊 My Progress' },
    { path: '/profile', label: 'Profile' },
  ];

  // Add role-specific items
  const getRoleSpecificItems = () => {
    if (!user) return [];

    const items = [];

    // Dashboard links based on role
    if (user.role === 'student') {
      items.push({ path: '/dashboard/student', label: '📊 Dashboard' });
    }
    if (user.role === 'teacher' || user.role === 'admin') {
      items.push({ path: '/dashboard/teacher', label: '📊 Teacher Dashboard' });
    }

    // Other role-specific items
    if (user.role === 'admin') {
      items.push({ path: '/admin', label: 'Admin' });
    }
    if (user.role === 'teacher' || user.role === 'admin') {
      items.push({ path: '/teacher/review', label: '👩‍🏫 Review Queue' });
    }

    return items;
  };

  const navItems = isAuthenticated ? authenticatedNavItems : publicNavItems;
  const roleSpecificItems = getRoleSpecificItems();

  const isActive = path => currentPath === path;

  return (
    <nav className="bg-white shadow-sm border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-bold text-primary-600">
              EcoQuest
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(item.path)
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-neutral-700 hover:text-primary-600 hover:bg-neutral-50'
                }`}
              >
                {item.label}
              </Link>
            ))}
            {roleSpecificItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(item.path)
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-neutral-700 hover:text-primary-600 hover:bg-neutral-50'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* CTA Button / User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-neutral-600">
                  Welcome, {user?.name}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="text-neutral-600 hover:text-neutral-900"
                >
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Button as={Link} to="/login" variant="ghost" size="sm">
                  Sign In
                </Button>
                <Button as={Link} to="/register" size="sm">
                  Sign Up
                </Button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-neutral-700 hover:text-primary-600 focus:outline-none focus:text-primary-600"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-neutral-200">
              {navItems.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    isActive(item.path)
                      ? 'text-primary-600 bg-primary-50'
                      : 'text-neutral-700 hover:text-primary-600 hover:bg-neutral-50'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              {roleSpecificItems.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    isActive(item.path)
                      ? 'text-primary-600 bg-primary-50'
                      : 'text-neutral-700 hover:text-primary-600 hover:bg-neutral-50'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}

              {isAuthenticated ? (
                <div className="pt-2 border-t border-neutral-200">
                  <div className="px-3 py-2 text-sm text-neutral-600">
                    Welcome, {user?.name}
                  </div>
                  <Button
                    variant="ghost"
                    className="w-full justify-center text-neutral-600 hover:text-neutral-900"
                    onClick={() => {
                      logout();
                      setIsMenuOpen(false);
                    }}
                  >
                    Sign Out
                  </Button>
                </div>
              ) : (
                <div className="pt-2 border-t border-neutral-200 space-y-2">
                  <Button
                    as={Link}
                    to="/login"
                    variant="ghost"
                    className="w-full justify-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign In
                  </Button>
                  <Button
                    as={Link}
                    to="/register"
                    className="w-full justify-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign Up
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
