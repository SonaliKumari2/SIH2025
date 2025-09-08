import React, { useState } from 'react';
import { apiClient } from '../services/api';
import useAuthStore from '../stores/authStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const AdminPanel = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState({});
  const [results, setResults] = useState({});
  const [error, setError] = useState(null);

  const handleAction = async (action, endpoint, method = 'POST') => {
    try {
      setLoading(prev => ({ ...prev, [action]: true }));
      setError(null);

      let response;
      if (method === 'POST') {
        response = await apiClient.post(endpoint);
      } else if (method === 'DELETE') {
        response = await apiClient.delete(endpoint);
      }

      setResults(prev => ({ ...prev, [action]: response.data }));
    } catch (err) {
      console.error(`Error with ${action}:`, err);
      setError(
        `${action} failed: ${err.response?.data?.message || err.message}`
      );
    } finally {
      setLoading(prev => ({ ...prev, [action]: false }));
    }
  };

  // Only allow admins
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600">
            This page is only accessible to administrators.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Panel 🛠️</h1>
          <p className="text-gray-600 mt-2">
            Testing and data management tools for administrators
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Challenge Management */}
          <Card>
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                🎯 Challenge Management
              </h2>
              <div className="space-y-4">
                <Button
                  onClick={() =>
                    handleAction('seedChallenges', '/seed/challenges', 'POST')
                  }
                  disabled={loading.seedChallenges}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {loading.seedChallenges
                    ? 'Creating...'
                    : 'Create Sample Challenges'}
                </Button>

                <Button
                  onClick={() =>
                    handleAction(
                      'clearChallenges',
                      '/seed/challenges',
                      'DELETE'
                    )
                  }
                  disabled={loading.clearChallenges}
                  className="w-full bg-red-600 hover:bg-red-700"
                >
                  {loading.clearChallenges
                    ? 'Clearing...'
                    : 'Clear All Challenges'}
                </Button>

                {results.seedChallenges && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                    <p className="text-green-800 text-sm">
                      ✅ Created {results.seedChallenges.data?.templates}{' '}
                      templates and {results.seedChallenges.data?.instances}{' '}
                      instances
                    </p>
                  </div>
                )}

                {results.clearChallenges && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-yellow-800 text-sm">
                      🗑️ Cleared{' '}
                      {results.clearChallenges.data?.templatesDeleted} templates
                      and {results.clearChallenges.data?.instancesDeleted}{' '}
                      instances
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Task Management */}
          <Card>
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                📋 Task Management
              </h2>
              <div className="space-y-4">
                <Button
                  onClick={() =>
                    handleAction('seedTasks', '/seed/tasks', 'POST')
                  }
                  disabled={loading.seedTasks}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {loading.seedTasks ? 'Creating...' : 'Create Sample Tasks'}
                </Button>

                <Button
                  onClick={() =>
                    handleAction('clearTasks', '/seed/tasks', 'DELETE')
                  }
                  disabled={loading.clearTasks}
                  className="w-full bg-red-600 hover:bg-red-700"
                >
                  {loading.clearTasks ? 'Clearing...' : 'Clear All Tasks'}
                </Button>

                {results.seedTasks && (
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                    <p className="text-blue-800 text-sm">
                      ✅ Created {results.seedTasks.data?.tasks} tasks
                    </p>
                  </div>
                )}

                {results.clearTasks && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-yellow-800 text-sm">
                      🗑️ Cleared {results.clearTasks.data?.tasksDeleted} tasks
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* System Status */}
          <Card className="lg:col-span-2">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                📊 System Status
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">User Info</h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>
                      <strong>Name:</strong> {user?.name}
                    </p>
                    <p>
                      <strong>Email:</strong> {user?.email}
                    </p>
                    <p>
                      <strong>Role:</strong> {user?.role}
                    </p>
                    <p>
                      <strong>School ID:</strong>{' '}
                      {user?.schoolId || 'Not assigned'}
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">
                    Quick Actions
                  </h3>
                  <div className="space-y-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => (window.location.href = '/challenges')}
                    >
                      View Challenges
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() =>
                        (window.location.href = '/dashboard/teacher')
                      }
                    >
                      Teacher Dashboard
                    </Button>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">
                    Instructions
                  </h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>1. Create sample challenges first</p>
                    <p>2. Create sample tasks for testing</p>
                    <p>3. Test the application features</p>
                    <p>4. Clear data when needed</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;

