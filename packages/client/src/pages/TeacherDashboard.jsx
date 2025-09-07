import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../services/api';
import useAuthStore from '../stores/authStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const TeacherDashboard = () => {
  const { user } = useAuthStore();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Task-related state
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    points: '',
  });
  const [taskFormLoading, setTaskFormLoading] = useState(false);
  const [taskFormError, setTaskFormError] = useState(null);

  // Task progress state
  const [selectedTaskProgress, setSelectedTaskProgress] = useState(null);
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [progressLoading, setProgressLoading] = useState(false);

  // Review queue state
  const [reviewQueue, setReviewQueue] = useState([]);
  const [reviewQueueLoading, setReviewQueueLoading] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    action: 'approve',
    feedback: '',
    isOutstanding: false,
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get('/dashboard/teacher');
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
        const response = await apiClient.get('/tasks?myTasks=true');
        setTasks(response.data.data.tasks);
      } catch (err) {
        console.error('Failed to fetch tasks:', err);
      } finally {
        setTasksLoading(false);
      }
    };

    fetchDashboardData();
    fetchTasks();
    fetchReviewQueue();
  }, []);

  const fetchReviewQueue = async () => {
    try {
      setReviewQueueLoading(true);
      const response = await apiClient.get('/tasks/review-queue');
      setReviewQueue(response.data.data.reviewQueue);
    } catch (err) {
      console.error('Failed to fetch review queue:', err);
    } finally {
      setReviewQueueLoading(false);
    }
  };

  const handleTaskFormChange = e => {
    const { name, value } = e.target;
    setTaskForm(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (taskFormError) {
      setTaskFormError(null);
    }
  };

  const handleTaskFormSubmit = async e => {
    e.preventDefault();

    // Basic validation
    if (
      !taskForm.title.trim() ||
      !taskForm.description.trim() ||
      !taskForm.points
    ) {
      setTaskFormError('All fields are required');
      return;
    }

    if (parseInt(taskForm.points) < 1 || parseInt(taskForm.points) > 1000) {
      setTaskFormError('Points must be between 1 and 1000');
      return;
    }

    try {
      setTaskFormLoading(true);
      setTaskFormError(null);

      const response = await apiClient.post('/tasks', {
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        points: parseInt(taskForm.points),
      });

      // Add new task to the list
      setTasks(prev => [response.data.data, ...prev]);

      // Reset form
      setTaskForm({ title: '', description: '', points: '' });
      setShowTaskForm(false);
    } catch (err) {
      console.error('Failed to create task:', err);
      console.error('Error response:', err.response?.data);
      console.error('Request data:', {
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        points: parseInt(taskForm.points),
      });
      setTaskFormError(
        err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.msg ||
          'Failed to create task'
      );
    } finally {
      setTaskFormLoading(false);
    }
  };

  const toggleTaskStatus = async (taskId, currentStatus) => {
    try {
      const response = await apiClient.patch(`/tasks/${taskId}/status`);

      // Update the task in the list
      setTasks(prev =>
        prev.map(task => (task._id === taskId ? response.data.data : task))
      );
    } catch (err) {
      console.error('Failed to toggle task status:', err);
    }
  };

  const fetchTaskProgress = async taskId => {
    try {
      setProgressLoading(true);
      const response = await apiClient.get(`/tasks/${taskId}/progress`);
      setSelectedTaskProgress(response.data.data);
      setProgressModalOpen(true);
    } catch (err) {
      console.error('Failed to fetch task progress:', err);
    } finally {
      setProgressLoading(false);
    }
  };

  const closeProgressModal = () => {
    setProgressModalOpen(false);
    setSelectedTaskProgress(null);
  };

  const openReviewModal = submission => {
    setSelectedSubmission(submission);
    setReviewForm({
      action: 'approve',
      feedback: '',
      isOutstanding: false,
    });
    setReviewModalOpen(true);
  };

  const closeReviewModal = () => {
    setReviewModalOpen(false);
    setSelectedSubmission(null);
    setReviewForm({
      action: 'approve',
      feedback: '',
      isOutstanding: false,
    });
  };

  const handleReviewSubmit = async e => {
    e.preventDefault();
    if (!selectedSubmission) return;

    try {
      const response = await apiClient.patch(
        `/tasks/${selectedSubmission.taskId._id}/review`,
        {
          studentId: selectedSubmission.studentId._id,
          action: reviewForm.action,
          feedback: reviewForm.feedback || undefined,
          isOutstanding:
            reviewForm.action === 'approve' ? reviewForm.isOutstanding : false,
        }
      );

      // Remove from review queue
      setReviewQueue(prev =>
        prev.filter(item => item._id !== selectedSubmission._id)
      );

      console.log(response.data.message);
      closeReviewModal();
    } catch (err) {
      console.error('Failed to review submission:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading teacher dashboard...</p>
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
    students,
    submissions,
    tasks: dashboardTasks,
    school,
  } = dashboardData || {};

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">
            Teacher Dashboard 👩‍🏫
          </h1>
          <p className="text-neutral-600 mt-2">
            Welcome back, {user?.name}! Monitor student progress and review
            submissions.
          </p>
          {school?.hasSchool && (
            <p className="text-sm text-neutral-500 mt-1">
              Managing students from your school
            </p>
          )}
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {/* Total Students */}
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="text-center">
              <div className="text-4xl mb-2">👥</div>
              <h3 className="text-lg font-semibold text-blue-800">Students</h3>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {students?.count || 0}
              </p>
              <p className="text-sm text-blue-700 mt-1">
                {school?.hasSchool ? 'In your school' : 'Total students'}
              </p>
            </div>
          </Card>

          {/* Pending Reviews */}
          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <div className="text-center">
              <div className="text-4xl mb-2">⏳</div>
              <h3 className="text-lg font-semibold text-orange-800">
                Pending Reviews
              </h3>
              <p className="text-3xl font-bold text-orange-600 mt-2">
                {submissions?.pendingCount || 0}
              </p>
              <p className="text-sm text-orange-700 mt-1">
                Awaiting your review
              </p>
            </div>
          </Card>

          {/* Total Submissions */}
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="text-center">
              <div className="text-4xl mb-2">📊</div>
              <h3 className="text-lg font-semibold text-green-800">
                Total Submissions
              </h3>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {submissions?.totalCount || 0}
              </p>
              <p className="text-sm text-green-700 mt-1">
                All time submissions
              </p>
            </div>
          </Card>

          {/* My Tasks */}
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="text-center">
              <div className="text-4xl mb-2">📋</div>
              <h3 className="text-lg font-semibold text-purple-800">
                My Tasks
              </h3>
              <p className="text-3xl font-bold text-purple-600 mt-2">
                {tasks.length}
              </p>
              <p className="text-sm text-purple-700 mt-1">
                Tasks created
                {dashboardTasks?.totalAcceptances > 0 && (
                  <span className="block text-xs text-green-700 mt-1">
                    {dashboardTasks.totalAcceptances} total acceptances
                  </span>
                )}
              </p>
            </div>
          </Card>
        </div>

        {/* Task Management Section */}
        <div className="mb-8">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-neutral-900">
                📋 Task Management
              </h2>
              <Button
                onClick={() => setShowTaskForm(!showTaskForm)}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {showTaskForm ? 'Cancel' : 'Create New Task'}
              </Button>
            </div>

            {/* Task Creation Form */}
            {showTaskForm && (
              <div className="mb-6 p-6 bg-neutral-50 rounded-lg border">
                <h3 className="text-lg font-medium text-neutral-900 mb-4">
                  Create New Task
                </h3>
                <form onSubmit={handleTaskFormSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="title"
                      className="block text-sm font-medium text-neutral-700 mb-1"
                    >
                      Task Title
                    </label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      value={taskForm.title}
                      onChange={handleTaskFormChange}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter task title (3-100 characters)"
                      maxLength={100}
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="description"
                      className="block text-sm font-medium text-neutral-700 mb-1"
                    >
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={taskForm.description}
                      onChange={handleTaskFormChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Describe the task in detail (10-1000 characters)"
                      maxLength={1000}
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="points"
                      className="block text-sm font-medium text-neutral-700 mb-1"
                    >
                      Points
                    </label>
                    <input
                      type="number"
                      id="points"
                      name="points"
                      value={taskForm.points}
                      onChange={handleTaskFormChange}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Points (1-1000)"
                      min="1"
                      max="1000"
                      required
                    />
                  </div>

                  {taskFormError && (
                    <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
                      {taskFormError}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button
                      type="submit"
                      disabled={taskFormLoading}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      {taskFormLoading ? 'Creating...' : 'Create Task'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowTaskForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Tasks List */}
            <div>
              <h3 className="text-lg font-medium text-neutral-900 mb-4">
                My Created Tasks
              </h3>
              {tasksLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p className="text-neutral-600">Loading tasks...</p>
                </div>
              ) : tasks.length > 0 ? (
                <div className="space-y-4">
                  {tasks.map(task => (
                    <div
                      key={task._id}
                      className="p-4 border border-neutral-200 rounded-lg hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-medium text-neutral-900">
                            {task.title}
                          </h4>
                          <p className="text-sm text-neutral-600 mt-1">
                            {task.description}
                          </p>
                          {/* Acceptance stats */}
                          <div className="flex items-center space-x-4 mt-2">
                            <span className="inline-flex items-center text-sm text-green-600">
                              <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                              {task.acceptedCount || 0} accepted
                            </span>
                            {task.declinedCount > 0 && (
                              <span className="inline-flex items-center text-sm text-red-600">
                                <span className="w-2 h-2 bg-red-500 rounded-full mr-1"></span>
                                {task.declinedCount} declined
                              </span>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => fetchTaskProgress(task._id)}
                            >
                              View Progress
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3 ml-4">
                          <span className="text-sm font-medium text-purple-600">
                            {task.points} points
                          </span>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              task.status === 'active'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {task.status}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              toggleTaskStatus(task._id, task.status)
                            }
                          >
                            {task.status === 'active'
                              ? 'Deactivate'
                              : 'Activate'}
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-neutral-500">
                        Created {new Date(task.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">📋</div>
                  <h4 className="text-lg font-medium text-neutral-900 mb-2">
                    No Tasks Created Yet
                  </h4>
                  <p className="text-neutral-600 mb-4">
                    Create your first task to assign work to students.
                  </p>
                  <Button
                    onClick={() => setShowTaskForm(true)}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    Create Your First Task
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Review Queue Section */}
        <div className="mb-8">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-neutral-900">
                📋 Review Queue ({reviewQueue.length})
              </h2>
              <Button
                onClick={fetchReviewQueue}
                variant="outline"
                size="sm"
                disabled={reviewQueueLoading}
              >
                {reviewQueueLoading ? 'Refreshing...' : 'Refresh'}
              </Button>
            </div>

            {reviewQueueLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-4"></div>
                <p className="text-neutral-600">Loading review queue...</p>
              </div>
            ) : reviewQueue.length > 0 ? (
              <div className="space-y-4">
                {reviewQueue.map(submission => (
                  <div
                    key={submission._id}
                    className="p-4 border border-neutral-200 rounded-lg hover:shadow-sm transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-medium text-neutral-900 mb-1">
                          {submission.taskId.title}
                        </h4>
                        <p className="text-sm text-neutral-600 mb-2">
                          Submitted by:{' '}
                          <span className="font-medium">
                            {submission.studentId.name}
                          </span>
                        </p>
                        <p className="text-xs text-neutral-500">
                          Submitted:{' '}
                          {new Date(
                            submission.submittedForReviewAt
                          ).toLocaleDateString()}{' '}
                          at{' '}
                          {new Date(
                            submission.submittedForReviewAt
                          ).toLocaleTimeString()}
                        </p>

                        {/* Proof files */}
                        {submission.proofUploads &&
                          submission.proofUploads.length > 0 && (
                            <div className="mt-3">
                              <p className="text-xs text-neutral-600 mb-2">
                                Proof files ({submission.proofUploads.length}):
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {submission.proofUploads.map((file, index) => (
                                  <a
                                    key={index}
                                    href={`/api/v1/tasks/proof/${file.filename}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded hover:bg-blue-100"
                                  >
                                    {file.mimeType.startsWith('image/')
                                      ? '🖼️'
                                      : file.mimeType === 'application/pdf'
                                        ? '📄'
                                        : file.mimeType.startsWith('video/')
                                          ? '🎥'
                                          : '📎'}
                                    <span className="ml-1 truncate max-w-xs">
                                      {file.originalName}
                                    </span>
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}

                        {/* Latest reflection */}
                        {submission.reflections &&
                          submission.reflections.length > 0 && (
                            <div className="mt-3 p-2 bg-neutral-50 rounded text-sm">
                              <p className="font-medium text-neutral-700 mb-1">
                                Latest reflection:
                              </p>
                              <p className="text-neutral-600">
                                {
                                  submission.reflections[
                                    submission.reflections.length - 1
                                  ].content
                                }
                              </p>
                            </div>
                          )}
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        <span className="text-sm font-medium text-orange-600">
                          {submission.taskId.points} points
                        </span>
                        <Button
                          size="sm"
                          onClick={() => openReviewModal(submission)}
                          className="bg-orange-600 hover:bg-orange-700"
                        >
                          Review
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="text-lg font-medium text-neutral-900 mb-2">
                  All Caught Up!
                </h3>
                <p className="text-neutral-600 mb-4">
                  No submissions are currently waiting for your review.
                </p>
              </div>
            )}
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Student List */}
          <div className="xl:col-span-2">
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-neutral-900 flex items-center">
                  👥 Student Eco-Points Leaderboard
                </h2>
                <Link to="/leaderboards">
                  <Button variant="outline" size="sm">
                    View Full Leaderboard
                  </Button>
                </Link>
              </div>

              {students?.list && students.list.length > 0 ? (
                <div className="space-y-4">
                  {students.list.slice(0, 10).map((student, index) => (
                    <div
                      key={student.id}
                      className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center justify-center w-8 h-8 bg-neutral-100 rounded-full">
                          <span className="text-sm font-semibold text-neutral-700">
                            {index + 1}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-medium text-neutral-900">
                            {student.name}
                          </h3>
                          <p className="text-sm text-neutral-600">
                            {student.email}
                          </p>
                          <p className="text-xs text-neutral-500">
                            Joined{' '}
                            {new Date(student.joinedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl font-bold text-green-600">
                            {student.ecoPoints}
                          </span>
                          <span className="text-sm text-neutral-600">pts</span>
                        </div>
                        {index < 3 && (
                          <span className="text-xs text-yellow-600 font-medium">
                            {index === 0
                              ? '🥇 Top Performer'
                              : index === 1
                                ? '🥈 Runner-up'
                                : '🥉 Third Place'}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">👥</div>
                  <h3 className="text-lg font-medium text-neutral-900 mb-2">
                    No Students Found
                  </h3>
                  <p className="text-neutral-600 mb-4">
                    {school?.hasSchool
                      ? 'No students have joined your school yet.'
                      : 'No students are registered in the system.'}
                  </p>
                  {!school?.hasSchool && (
                    <Link to="/school/join">
                      <Button>Join a School</Button>
                    </Link>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Tasks to Verify */}
          <div>
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-neutral-900 flex items-center">
                  ✅ Tasks to Verify
                </h2>
                <Link to="/teacher/review">
                  <Button variant="outline" size="sm">
                    Review Queue
                  </Button>
                </Link>
              </div>

              {submissions?.pending && submissions.pending.length > 0 ? (
                <div className="space-y-4">
                  {submissions.pending.slice(0, 5).map(submission => (
                    <div
                      key={submission._id}
                      className="p-4 border border-neutral-200 rounded-lg hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-neutral-900 text-sm">
                          {submission.challengeId?.templateId?.title ||
                            'Challenge Submission'}
                        </h3>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          Pending
                        </span>
                      </div>
                      <p className="text-sm text-neutral-600 mb-2">
                        By: {submission.userId?.name || 'Unknown Student'}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Submitted{' '}
                        {new Date(submission.createdAt).toLocaleDateString()}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xs text-green-600 font-medium">
                          {submission.challengeId?.templateId?.points || 0}{' '}
                          points
                        </span>
                        <Button size="sm" variant="outline">
                          Review
                        </Button>
                      </div>
                    </div>
                  ))}

                  {submissions.pending.length > 5 && (
                    <div className="text-center pt-4">
                      <Link to="/teacher/review">
                        <Button size="sm">
                          View All {submissions.pendingCount} Pending
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">✅</div>
                  <h3 className="text-lg font-medium text-neutral-900 mb-2">
                    All Caught Up!
                  </h3>
                  <p className="text-neutral-600 mb-4">
                    No submissions are currently waiting for your review.
                  </p>
                  <Link to="/teacher/review">
                    <Button variant="outline">View History</Button>
                  </Link>
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Quick Actions */}
        <Card className="mt-8">
          <h2 className="text-xl font-semibold text-neutral-900 mb-6">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button
              onClick={() => setShowTaskForm(true)}
              className="w-full justify-start bg-purple-600 hover:bg-purple-700"
            >
              📋 Create Task
            </Button>
            <Link to="/teacher/review">
              <Button className="w-full justify-start" variant="outline">
                📋 Review Submissions
              </Button>
            </Link>
            <Link to="/leaderboards">
              <Button className="w-full justify-start" variant="outline">
                🏆 View Leaderboards
              </Button>
            </Link>
            <Link to="/challenges">
              <Button className="w-full justify-start" variant="outline">
                🎯 Browse Challenges
              </Button>
            </Link>
          </div>
        </Card>

        {/* Task Progress Modal */}
        {progressModalOpen && selectedTaskProgress && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-neutral-900">
                  Task Progress: {selectedTaskProgress.task.title}
                </h3>
                <Button variant="outline" onClick={closeProgressModal}>
                  ✕
                </Button>
              </div>

              {/* Progress Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-blue-50">
                  <div className="text-center p-3">
                    <div className="text-2xl font-bold text-blue-600">
                      {selectedTaskProgress.summary.accepted}
                    </div>
                    <div className="text-sm text-blue-700">Accepted</div>
                  </div>
                </Card>
                <Card className="bg-orange-50">
                  <div className="text-center p-3">
                    <div className="text-2xl font-bold text-orange-600">
                      {selectedTaskProgress.summary.inProgress}
                    </div>
                    <div className="text-sm text-orange-700">In Progress</div>
                  </div>
                </Card>
                <Card className="bg-green-50">
                  <div className="text-center p-3">
                    <div className="text-2xl font-bold text-green-600">
                      {selectedTaskProgress.summary.completed}
                    </div>
                    <div className="text-sm text-green-700">Completed</div>
                  </div>
                </Card>
                <Card className="bg-gray-50">
                  <div className="text-center p-3">
                    <div className="text-2xl font-bold text-gray-600">
                      {selectedTaskProgress.summary.total}
                    </div>
                    <div className="text-sm text-gray-700">Total</div>
                  </div>
                </Card>
              </div>

              {/* Student Progress List */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold">Student Progress</h4>
                {selectedTaskProgress.progressRecords.map(progress => (
                  <Card key={progress._id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h5 className="font-medium text-neutral-900">
                          {progress.studentId.name}
                        </h5>
                        <p className="text-sm text-neutral-600">
                          {progress.studentId.email}
                        </p>

                        {/* Progress bar */}
                        <div className="mt-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span>Progress</span>
                            <span>{progress.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                progress.status === 'completed'
                                  ? 'bg-green-500'
                                  : progress.status === 'in-progress'
                                    ? 'bg-blue-500'
                                    : 'bg-gray-400'
                              }`}
                              style={{ width: `${progress.progress}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Reflections */}
                        {progress.reflections &&
                          progress.reflections.length > 0 && (
                            <div className="mt-4">
                              <h6 className="text-sm font-medium text-neutral-700 mb-2">
                                Reflections ({progress.reflections.length})
                              </h6>
                              <div className="space-y-2">
                                {progress.reflections
                                  .slice(-3)
                                  .map((reflection, index) => (
                                    <div
                                      key={index}
                                      className="bg-neutral-50 p-3 rounded text-sm"
                                    >
                                      <p className="text-neutral-800">
                                        {reflection.content}
                                      </p>
                                      <p className="text-neutral-500 text-xs mt-1">
                                        At {reflection.progress}% •{' '}
                                        {new Date(
                                          reflection.createdAt
                                        ).toLocaleDateString()}
                                      </p>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}
                      </div>

                      <div className="ml-4 text-right">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            progress.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : progress.status === 'in-progress'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {progress.status}
                        </span>

                        {progress.startedAt && (
                          <p className="text-xs text-neutral-500 mt-1">
                            Started:{' '}
                            {new Date(progress.startedAt).toLocaleDateString()}
                          </p>
                        )}

                        {progress.completedAt && (
                          <p className="text-xs text-neutral-500 mt-1">
                            Completed:{' '}
                            {new Date(
                              progress.completedAt
                            ).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}

                {selectedTaskProgress.progressRecords.length === 0 && (
                  <div className="text-center py-8 text-neutral-500">
                    No students have started this task yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Review Modal */}
        {reviewModalOpen && selectedSubmission && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-neutral-900">
                  Review Submission
                </h3>
                <Button variant="outline" onClick={closeReviewModal}>
                  ✕
                </Button>
              </div>

              <div className="mb-6">
                <h4 className="text-lg font-medium text-neutral-900 mb-2">
                  {selectedSubmission.taskId.title}
                </h4>
                <p className="text-sm text-neutral-600 mb-2">
                  Student:{' '}
                  <span className="font-medium">
                    {selectedSubmission.studentId.name}
                  </span>{' '}
                  ({selectedSubmission.studentId.email})
                </p>
                <p className="text-sm text-neutral-600 mb-4">
                  Points:{' '}
                  <span className="font-medium">
                    {selectedSubmission.taskId.points}
                  </span>
                </p>

                {/* Task description */}
                <div className="mb-4 p-3 bg-neutral-50 rounded">
                  <p className="text-sm text-neutral-700">
                    {selectedSubmission.taskId.description}
                  </p>
                </div>

                {/* Proof files preview */}
                {selectedSubmission.proofUploads &&
                  selectedSubmission.proofUploads.length > 0 && (
                    <div className="mb-4">
                      <h5 className="text-sm font-medium text-neutral-700 mb-2">
                        Submitted Files (
                        {selectedSubmission.proofUploads.length}):
                      </h5>
                      <div className="grid grid-cols-2 gap-2">
                        {selectedSubmission.proofUploads.map((file, index) => (
                          <a
                            key={index}
                            href={`/api/v1/tasks/proof/${file.filename}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center p-2 border border-neutral-200 rounded hover:bg-neutral-50"
                          >
                            <span className="text-lg mr-2">
                              {file.mimeType.startsWith('image/')
                                ? '🖼️'
                                : file.mimeType === 'application/pdf'
                                  ? '📄'
                                  : file.mimeType.startsWith('video/')
                                    ? '🎥'
                                    : '📎'}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-neutral-900 truncate">
                                {file.originalName}
                              </p>
                              <p className="text-xs text-neutral-500">
                                {(file.size / 1024 / 1024).toFixed(1)} MB
                              </p>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Student reflections */}
                {selectedSubmission.reflections &&
                  selectedSubmission.reflections.length > 0 && (
                    <div className="mb-4">
                      <h5 className="text-sm font-medium text-neutral-700 mb-2">
                        Student Reflections:
                      </h5>
                      <div className="space-y-2">
                        {selectedSubmission.reflections.map(
                          (reflection, index) => (
                            <div
                              key={index}
                              className="p-3 bg-neutral-50 rounded text-sm"
                            >
                              <p className="text-neutral-800 mb-1">
                                {reflection.content}
                              </p>
                              <p className="text-neutral-500 text-xs">
                                At {reflection.progress}% •{' '}
                                {new Date(
                                  reflection.createdAt
                                ).toLocaleDateString()}
                              </p>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
              </div>

              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Decision *
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="action"
                        value="approve"
                        checked={reviewForm.action === 'approve'}
                        onChange={e =>
                          setReviewForm(prev => ({
                            ...prev,
                            action: e.target.value,
                          }))
                        }
                        className="mr-2"
                      />
                      <span className="text-green-700">✅ Approve</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="action"
                        value="reject"
                        checked={reviewForm.action === 'reject'}
                        onChange={e =>
                          setReviewForm(prev => ({
                            ...prev,
                            action: e.target.value,
                          }))
                        }
                        className="mr-2"
                      />
                      <span className="text-red-700">❌ Reject</span>
                    </label>
                  </div>
                </div>

                {reviewForm.action === 'approve' && (
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={reviewForm.isOutstanding}
                        onChange={e =>
                          setReviewForm(prev => ({
                            ...prev,
                            isOutstanding: e.target.checked,
                          }))
                        }
                        className="mr-2"
                      />
                      <span className="text-sm font-medium text-yellow-700">
                        🌟 Mark as Outstanding (+20% bonus points)
                      </span>
                    </label>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Feedback{' '}
                    {reviewForm.action === 'reject'
                      ? '(Required)'
                      : '(Optional)'}
                  </label>
                  <textarea
                    value={reviewForm.feedback}
                    onChange={e =>
                      setReviewForm(prev => ({
                        ...prev,
                        feedback: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    rows="4"
                    placeholder={
                      reviewForm.action === 'approve'
                        ? 'Great work! Your submission demonstrates...'
                        : 'Please improve the following aspects and resubmit...'
                    }
                    maxLength="1000"
                    required={reviewForm.action === 'reject'}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {reviewForm.feedback.length}/1000 characters
                  </p>
                </div>

                <div className="flex justify-end space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeReviewModal}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className={
                      reviewForm.action === 'approve'
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-red-600 hover:bg-red-700'
                    }
                  >
                    {reviewForm.action === 'approve'
                      ? 'Approve Submission'
                      : 'Reject Submission'}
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

export default TeacherDashboard;
