import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../stores/authStore';
import SectionHeader from '../components/ui/SectionHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const SchoolJoin = () => {
  const [formData, setFormData] = useState({
    inviteCode: '',
  });
  const [errors, setErrors] = useState({});

  const { user, joinSchool, isLoading, error, isAuthenticated } =
    useAuthStore();
  const navigate = useNavigate();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Redirect if already in a school
  useEffect(() => {
    if (user?.schoolId) {
      navigate('/profile', { replace: true });
    }
  }, [user?.schoolId, navigate]);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value.toUpperCase(), // Convert to uppercase for invite codes
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.inviteCode.trim()) {
      newErrors.inviteCode = 'School invite code is required';
    } else if (formData.inviteCode.length !== 8) {
      newErrors.inviteCode = 'School invite code must be exactly 8 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const result = await joinSchool(formData.inviteCode);

    if (result.success) {
      navigate('/profile', { replace: true });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-neutral-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="Join a School"
          description="Enter your school's invite code to join the EcoQuest community"
          className="text-center mb-8"
        />

        <Card className="p-6">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-blue-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  How to get your school's invite code
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  <ul className="list-disc list-inside space-y-1">
                    <li>Contact your school administrator or teacher</li>
                    <li>
                      Ask them to provide the 8-character EcoQuest invite code
                    </li>
                    <li>
                      Enter the code below to join your school's community
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="inviteCode"
                className="block text-sm font-medium text-neutral-700 mb-2"
              >
                School Invite Code
              </label>
              <input
                type="text"
                id="inviteCode"
                name="inviteCode"
                value={formData.inviteCode}
                onChange={handleChange}
                className={`input text-center text-lg font-mono tracking-wider ${errors.inviteCode ? 'border-red-500' : ''}`}
                placeholder="ABCD1234"
                maxLength="8"
                aria-describedby={
                  errors.inviteCode ? 'invite-code-error' : undefined
                }
                aria-invalid={!!errors.inviteCode}
              />
              {errors.inviteCode && (
                <p id="invite-code-error" className="mt-1 text-sm text-red-600">
                  {errors.inviteCode}
                </p>
              )}
              <p className="mt-1 text-xs text-neutral-500">
                Enter the 8-character invite code provided by your school
              </p>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full justify-center"
            >
              {isLoading ? 'Joining School...' : 'Join School'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-neutral-600">
              Don't have an invite code?{' '}
              <a
                href="/contact"
                className="font-medium text-primary-600 hover:text-primary-500 transition-colors"
              >
                Contact us
              </a>{' '}
              to learn how your school can join EcoQuest.
            </p>
          </div>
        </Card>

        <div className="mt-8 text-center">
          <Button
            variant="ghost"
            onClick={() => navigate('/profile')}
            className="text-neutral-500 hover:text-neutral-700"
          >
            ← Back to Profile
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SchoolJoin;
