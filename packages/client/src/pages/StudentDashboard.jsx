import { useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import useAuthStore from '../stores/authStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const StudentDashboard = () => {
  const { user } = useAuthStore();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Task-related state
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get('/dashboard/student');
        setDashboardData(response.data.data);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError(
          err.response?.data?.message || 'Failed to load dashboard data'
        );
      } finally {
        setLoading(false);
      }
    };

    const fetchTasks = async () => {
      try {
        setTasksLoading(true);
        const response = await apiClient.get('/tasks');
        setTasks(response.data.data.tasks);
      } catch (err) {
        console.error('Failed to fetch tasks:', err);
      } finally {
        setTasksLoading(false);
      }
    };

    fetchDashboardData();
    fetchTasks();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">⚠️</div>
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </div>
    );
  }

  const { ecoPoints, challenges, submissions } = dashboardData || {};

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">
            Welcome back, {user?.name}! 🌱
          </h1>
          <p className="text-neutral-600 mt-2">
            Here's your environmental impact overview
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {/* Eco Points */}
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="text-center">
              <div className="text-4xl mb-2">🌟</div>
              <h3 className="text-lg font-semibold text-green-800">
                Eco Points
              </h3>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {ecoPoints?.total || 0}
              </p>
              <p className="text-sm text-green-700 mt-1">Total points earned</p>
            </div>
          </Card>

          {/* Active Challenges */}
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="text-center">
              <div className="text-4xl mb-2">🎯</div>
              <h3 className="text-lg font-semibold text-blue-800">
                Active Challenges
              </h3>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {challenges?.count || 0}
              </p>
              <p className="text-sm text-blue-700 mt-1">
                Currently participating
              </p>
            </div>
          </Card>

          {/* Submissions */}
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="text-center">
              <div className="text-4xl mb-2">📊</div>
              <h3 className="text-lg font-semibold text-purple-800">
                Submissions
              </h3>
              <p className="text-3xl font-bold text-purple-600 mt-2">
                {submissions?.count || 0}
              </p>
              <p className="text-sm text-purple-700 mt-1">Total submissions</p>
            </div>
          </Card>

          {/* Available Tasks */}
          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <div className="text-center">
              <div className="text-4xl mb-2">📋</div>
              <h3 className="text-lg font-semibold text-orange-800">
                Available Tasks
              </h3>
              <p className="text-3xl font-bold text-orange-600 mt-2">
                {tasks.length}
              </p>
              <p className="text-sm text-orange-700 mt-1">Tasks to complete</p>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Available Tasks Section */}
          <div className="lg:col-span-2">
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-neutral-900 flex items-center">
                  📋 Available Tasks
                </h2>
                <Button variant="outline" size="sm">
                  View All Tasks
                </Button>
              </div>

              {tasksLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-4"></div>
                  <p className="text-neutral-600">Loading tasks...</p>
                </div>
              ) : tasks.length > 0 ? (
                <div className="space-y-4">
                  {tasks.slice(0, 6).map(task => (
                    <div
                      key={task._id}
                      className="p-4 border border-neutral-200 rounded-lg hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-medium text-neutral-900 mb-2">
                            {task.title}
                          </h3>
                          <p className="text-sm text-neutral-600 mb-3">
                            {task.description}
                          </p>
                        </div>
                        <div className="text-right ml-4">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-lg font-bold text-orange-600">
                              {task.points}
                            </span>
                            <span className="text-sm text-neutral-600">
                              pts
                            </span>
                          </div>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Active
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-neutral-500">
                          Assigned by: {task.assignedBy?.name || 'Teacher'} •{' '}
                          {new Date(task.createdAt).toLocaleDateString()}
                        </p>
                        <Button
                          size="sm"
                          className="bg-orange-600 hover:bg-orange-700"
                        >
                          Start Task
                        </Button>
                      </div>
                    </div>
                  ))}

                  {tasks.length > 6 && (
                    <div className="text-center pt-4">
                      <Button variant="outline">
                        View All {tasks.length} Tasks
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">📋</div>
                  <h3 className="text-lg font-medium text-neutral-900 mb-2">
                    No Tasks Available
                  </h3>
                  <p className="text-neutral-600 mb-4">
                    Your teachers haven't assigned any tasks yet. Check back
                    later!
                  </p>
                  <Button variant="outline">Refresh Tasks</Button>
                </div>
              )}
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* My Challenges Section */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-neutral-900 flex items-center">
                  🎯 My Challenges
                </h2>
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </div>

              {challenges?.active && challenges.active.length > 0 ? (
                <div className="space-y-4">
                  {challenges.active.map(challenge => (
                    <div
                      key={challenge._id}
                      className="p-4 border border-neutral-200 rounded-lg hover:shadow-sm transition-shadow"
                    >
                      <h3 className="font-medium text-neutral-900 mb-2">
                        {challenge.templateId?.title || 'Challenge'}
                      </h3>
                      <p className="text-sm text-neutral-600 mb-3">
                        {challenge.templateId?.description ||
                          'No description available'}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {challenge.templateId?.category || 'General'}
                        </span>
                        <span className="text-sm font-medium text-green-600">
                          {challenge.templateId?.points || 0} points
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">🌱</div>
                  <h3 className="text-lg font-medium text-neutral-900 mb-2">
                    No Active Challenges
                  </h3>
                  <p className="text-neutral-600 mb-4">
                    Start your environmental journey by joining some challenges!
                  </p>
                  <Button>Browse Challenges</Button>
                </div>
              )}
            </Card>

            {/* My Submissions Section */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-neutral-900 flex items-center">
                  📝 My Submissions
                </h2>
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </div>

              {submissions?.recent && submissions.recent.length > 0 ? (
                <div className="space-y-4">
                  {submissions.recent.slice(0, 3).map(submission => (
                    <div
                      key={submission._id}
                      className="p-4 border border-neutral-200 rounded-lg hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-neutral-900">
                          {submission.challengeId?.templateId?.title ||
                            'Challenge Submission'}
                        </h3>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            submission.status === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : submission.status === 'rejected'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {submission.status}
                        </span>
                      </div>
                      <p className="text-sm text-neutral-600 mb-2">
                        Submitted{' '}
                        {new Date(submission.createdAt).toLocaleDateString()}
                      </p>
                      {submission.teacherNote && (
                        <p className="text-sm text-neutral-700 bg-neutral-50 p-2 rounded">
                          <strong>Teacher Note:</strong>{' '}
                          {submission.teacherNote}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">📝</div>
                  <h3 className="text-lg font-medium text-neutral-900 mb-2">
                    No Submissions Yet
                  </h3>
                  <p className="text-neutral-600 mb-4">
                    Complete challenges and submit your environmental actions to
                    start earning points!
                  </p>
                  <Button>Start a Challenge</Button>
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Recent Points Activity */}
        {ecoPoints?.recent && ecoPoints.recent.length > 0 && (
          <Card className="mt-8">
            <h2 className="text-xl font-semibold text-neutral-900 mb-6 flex items-center">
              ⭐ Recent Points Activity
            </h2>
            <div className="space-y-3">
              {ecoPoints.recent.slice(0, 5).map(transaction => (
                <div
                  key={transaction._id}
                  className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-neutral-900">
                      +{transaction.points} points
                    </p>
                    <p className="text-sm text-neutral-600">
                      From {transaction.source} •{' '}
                      {new Date(transaction.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-green-600 font-semibold">
                    +{transaction.points}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
