import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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
  const [taskActionLoading, setTaskActionLoading] = useState({});

  // Progress tracking state
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [progressForm, setProgressForm] = useState({
    progress: 0,
    reflection: '',
  });

  // Proof submission state
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [proofFiles, setProofFiles] = useState([]);
  const [proofReflection, setProofReflection] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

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

  const handleTaskAction = async (taskId, action) => {
    try {
      setTaskActionLoading(prev => ({ ...prev, [taskId]: true }));

      const endpoint = action === 'accept' ? 'accept' : 'decline';
      const response = await apiClient.post(`/tasks/${taskId}/${endpoint}`);

      // Update the task in the list
      setTasks(prev =>
        prev.map(task => {
          if (task._id === taskId) {
            return {
              ...task,
              isAcceptedByMe: action === 'accept',
              isDeclinedByMe: action === 'decline',
            };
          }
          return task;
        })
      );

      // Show success message (you could add a toast notification here)
      console.log(response.data.message);
    } catch (err) {
      console.error(`Failed to ${action} task:`, err);
      // You could show an error toast here
    } finally {
      setTaskActionLoading(prev => ({ ...prev, [taskId]: false }));
    }
  };

  const handleStartTask = async taskId => {
    try {
      setTaskActionLoading(prev => ({ ...prev, [taskId]: true }));

      const response = await apiClient.post(`/tasks/${taskId}/start`);

      // Update the task in the list
      setTasks(prev =>
        prev.map(task => {
          if (task._id === taskId) {
            return {
              ...task,
              progressStatus: 'in-progress',
              progress: 0,
              startedAt: response.data.data.startedAt,
            };
          }
          return task;
        })
      );

      console.log(response.data.message);
    } catch (err) {
      console.error('Failed to start task:', err);
    } finally {
      setTaskActionLoading(prev => ({ ...prev, [taskId]: false }));
    }
  };

  const handleUpdateProgress = async (taskId, progress, reflection = '') => {
    try {
      const response = await apiClient.patch(`/tasks/${taskId}/progress`, {
        progress,
        reflection: reflection || undefined,
      });

      // Update the task in the list
      setTasks(prev =>
        prev.map(task => {
          if (task._id === taskId) {
            return {
              ...task,
              progress: response.data.data.progress,
              reflections: response.data.data.reflections,
            };
          }
          return task;
        })
      );

      return response.data;
    } catch (err) {
      console.error('Failed to update progress:', err);
      throw err;
    }
  };

  const handleSubmitProof = async (taskId, files, reflection = '') => {
    try {
      setUploadLoading(true);

      const formData = new FormData();
      files.forEach(file => {
        formData.append('proofs', file);
      });
      if (reflection) {
        formData.append('reflection', reflection);
      }

      const response = await apiClient.post(
        `/tasks/${taskId}/proof`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 120000, // 2 minutes for file uploads
          onUploadProgress: progressEvent => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
          },
        }
      );

      // Update the task in the list
      setTasks(prev =>
        prev.map(task => {
          if (task._id === taskId) {
            return {
              ...task,
              progressStatus: 'ready-for-review',
              progress: 100,
              submittedForReviewAt: response.data.data.submittedForReviewAt,
              proofUploads: response.data.data.proofUploads,
            };
          }
          return task;
        })
      );

      console.log(response.data.message);
      return response.data;
    } catch (err) {
      console.error('Failed to submit proof:', err);
      throw err;
    } finally {
      setUploadLoading(false);
      setUploadProgress(0);
    }
  };

  const openProgressModal = task => {
    setSelectedTask(task);
    setProgressForm({
      progress: task.progress || 0,
      reflection: '',
    });
    setProgressModalOpen(true);
  };

  const closeProgressModal = () => {
    setProgressModalOpen(false);
    setSelectedTask(null);
    setProgressForm({ progress: 0, reflection: '' });
  };

  const openProofModal = task => {
    setSelectedTask(task);
    setProofFiles([]);
    setProofReflection('');
    setProofModalOpen(true);
  };

  const closeProofModal = () => {
    setProofModalOpen(false);
    setSelectedTask(null);
    setProofFiles([]);
    setProofReflection('');
    setUploadProgress(0);
  };

  const handleFileSelect = e => {
    const files = Array.from(e.target.files);
    setProofFiles(prev => [...prev, ...files].slice(0, 5)); // Max 5 files
  };

  const removeFile = index => {
    setProofFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleProgressSubmit = async e => {
    e.preventDefault();
    if (!selectedTask) return;

    try {
      if (progressForm.progress === 100) {
        // Open proof modal instead of completing directly
        closeProgressModal();
        openProofModal(selectedTask);
      } else {
        // Update progress
        await handleUpdateProgress(
          selectedTask._id,
          progressForm.progress,
          progressForm.reflection
        );
        closeProgressModal();
      }
    } catch (err) {
      // Error handled in the respective functions
    }
  };

  const handleProofSubmit = async e => {
    e.preventDefault();
    if (!selectedTask || proofFiles.length === 0) return;

    try {
      await handleSubmitProof(selectedTask._id, proofFiles, proofReflection);
      closeProofModal();
    } catch (err) {
      // Error handled in handleSubmitProof
    }
  };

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

  const {
    ecoPoints,
    challenges,
    submissions,
    gamification,
    tasks: dashboardTaskData,
  } = dashboardData || {};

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
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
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

          {/* XP & Level */}
          <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200">
            <div className="text-center">
              <div className="text-4xl mb-2">⚡</div>
              <h3 className="text-lg font-semibold text-indigo-800">
                Level {gamification?.level || 1}
              </h3>
              <p className="text-3xl font-bold text-indigo-600 mt-2">
                {gamification?.xp || 0} XP
              </p>
              <p className="text-sm text-indigo-700 mt-1">
                {gamification?.xpForNextLevel || 100} XP to next level
              </p>
              {gamification?.currentStreak > 0 && (
                <p className="text-xs text-indigo-600 mt-1">
                  🔥 {gamification.currentStreak} day streak
                </p>
              )}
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
                <Link to="/tasks">
                  <Button variant="outline" size="sm">
                    View All Tasks
                  </Button>
                </Link>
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
                        <div className="flex items-center space-x-2">
                          {task.progressStatus === 'approved' ? (
                            <div className="flex items-center space-x-2">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                ✅ Approved
                              </span>
                              <span className="text-sm text-green-600 font-medium">
                                {task.completedAt &&
                                  `Approved ${new Date(task.completedAt).toLocaleDateString()}`}
                              </span>
                            </div>
                          ) : task.progressStatus === 'ready-for-review' ? (
                            <div className="flex items-center space-x-2">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                ⏳ Under Review
                              </span>
                              <span className="text-sm text-yellow-600 font-medium">
                                {task.submittedForReviewAt &&
                                  `Submitted ${new Date(task.submittedForReviewAt).toLocaleDateString()}`}
                              </span>
                            </div>
                          ) : task.progressStatus === 'rejected' ? (
                            <div className="flex items-center space-x-2">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                ❌ Rejected
                              </span>
                              <Button
                                size="sm"
                                onClick={() => openProofModal(task)}
                                className="bg-orange-600 hover:bg-orange-700"
                              >
                                Resubmit
                              </Button>
                            </div>
                          ) : task.progressStatus === 'in-progress' ? (
                            <div className="flex items-center space-x-2">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs font-medium text-gray-700">
                                    Progress
                                  </span>
                                  <span className="text-xs font-medium text-gray-700">
                                    {task.progress}%
                                  </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${task.progress}%` }}
                                  ></div>
                                </div>
                              </div>
                              {task.progress >= 100 ? (
                                <Button
                                  size="sm"
                                  onClick={() => openProofModal(task)}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  Upload Proof
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={() => openProgressModal(task)}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  Update Progress
                                </Button>
                              )}
                            </div>
                          ) : task.isAcceptedByMe ? (
                            <div className="flex items-center space-x-2">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                ✓ Accepted
                              </span>
                              <Button
                                size="sm"
                                onClick={() => handleStartTask(task._id)}
                                disabled={taskActionLoading[task._id]}
                                className="bg-orange-600 hover:bg-orange-700"
                              >
                                {taskActionLoading[task._id]
                                  ? 'Starting...'
                                  : 'Start Task'}
                              </Button>
                            </div>
                          ) : task.isDeclinedByMe ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              ✗ Declined
                            </span>
                          ) : (
                            <div className="flex items-center space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleTaskAction(task._id, 'decline')
                                }
                                disabled={taskActionLoading[task._id]}
                                className="text-red-600 border-red-300 hover:bg-red-50"
                              >
                                {taskActionLoading[task._id]
                                  ? 'Loading...'
                                  : 'Decline'}
                              </Button>
                              <Button
                                size="sm"
                                onClick={() =>
                                  handleTaskAction(task._id, 'accept')
                                }
                                disabled={taskActionLoading[task._id]}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                {taskActionLoading[task._id]
                                  ? 'Loading...'
                                  : 'Accept'}
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {tasks.length > 6 && (
                    <div className="text-center pt-4">
                      <Link to="/tasks">
                        <Button variant="outline">
                          View All {tasks.length} Tasks
                        </Button>
                      </Link>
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
                  <Button
                    variant="outline"
                    onClick={() => window.location.reload()}
                  >
                    Refresh Tasks
                  </Button>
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
                <Link to="/challenges">
                  <Button variant="outline" size="sm">
                    View All
                  </Button>
                </Link>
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
                  <Link to="/challenges">
                    <Button>Browse Challenges</Button>
                  </Link>
                </div>
              )}
            </Card>

            {/* My Submissions Section */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-neutral-900 flex items-center">
                  📝 My Submissions
                </h2>
                <Link to="/my-progress">
                  <Button variant="outline" size="sm">
                    View All
                  </Button>
                </Link>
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
                  <Link to="/challenges">
                    <Button>Start a Challenge</Button>
                  </Link>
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

        {/* Progress Update Modal */}
        {progressModalOpen && selectedTask && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">
                Update Progress: {selectedTask.title}
              </h3>

              <form onSubmit={handleProgressSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Progress ({progressForm.progress}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={progressForm.progress}
                    onChange={e =>
                      setProgressForm(prev => ({
                        ...prev,
                        progress: parseInt(e.target.value),
                      }))
                    }
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Reflection (Optional)
                  </label>
                  <textarea
                    value={progressForm.reflection}
                    onChange={e =>
                      setProgressForm(prev => ({
                        ...prev,
                        reflection: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows="3"
                    placeholder="Share your thoughts on the progress so far..."
                    maxLength="500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {progressForm.reflection.length}/500 characters
                  </p>
                </div>

                <div className="flex justify-end space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeProgressModal}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className={
                      progressForm.progress === 100
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-blue-600 hover:bg-blue-700'
                    }
                  >
                    {progressForm.progress === 100
                      ? 'Ready for Proof'
                      : 'Update Progress'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Proof Submission Modal */}
        {proofModalOpen && selectedTask && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">
                Submit Proof: {selectedTask.title}
              </h3>

              {selectedTask.teacherFeedback && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <h4 className="text-sm font-medium text-red-800 mb-1">
                    Teacher Feedback:
                  </h4>
                  <p className="text-sm text-red-700">
                    {selectedTask.teacherFeedback}
                  </p>
                </div>
              )}

              <form onSubmit={handleProofSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Upload Proof Files *
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*,application/pdf,video/*"
                    onChange={handleFileSelect}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Supported: Images (JPG, PNG, GIF), PDFs, Videos (MP4, WebM,
                    MOV, AVI). Max 5 files, 50MB each.
                  </p>
                </div>

                {proofFiles.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-neutral-700 mb-2">
                      Selected Files:
                    </h4>
                    <div className="space-y-2">
                      {proofFiles.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 bg-gray-50 rounded"
                        >
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600">
                              {file.type.startsWith('image/')
                                ? '🖼️'
                                : file.type === 'application/pdf'
                                  ? '📄'
                                  : file.type.startsWith('video/')
                                    ? '🎥'
                                    : '📎'}
                            </span>
                            <span className="text-sm text-gray-800 truncate max-w-xs">
                              {file.name}
                            </span>
                            <span className="text-xs text-gray-500">
                              ({(file.size / 1024 / 1024).toFixed(1)} MB)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="text-red-500 hover:text-red-700 text-sm"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Final Reflection (Optional)
                  </label>
                  <textarea
                    value={proofReflection}
                    onChange={e => setProofReflection(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    rows="3"
                    placeholder="Describe what you accomplished and any challenges you faced..."
                    maxLength="500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {proofReflection.length}/500 characters
                  </p>
                </div>

                <div className="flex justify-end space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeProofModal}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={proofFiles.length === 0 || uploadLoading}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {uploadLoading
                      ? `Uploading... ${uploadProgress}%`
                      : 'Submit for Review'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
