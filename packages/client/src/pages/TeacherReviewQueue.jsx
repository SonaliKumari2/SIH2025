import React, { useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';

const TeacherReviewQueue = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('ready-for-review');
  const [reviewingId, setReviewingId] = useState(null);
  const [submissionCounts, setSubmissionCounts] = useState({
    'ready-for-review': 0,
    approved: 0,
    rejected: 0,
  });
  const [reviewData, setReviewData] = useState({
    action: 'approve',
    feedback: '',
    isOutstanding: false,
  });

  const toast = useToast();

  useEffect(() => {
    fetchSubmissions();
  }, [selectedStatus]);

  useEffect(() => {
    fetchSubmissionCounts();
  }, []);

  const fetchSubmissionCounts = async () => {
    try {
      const statuses = ['ready-for-review', 'approved', 'rejected'];
      const counts = {};

      await Promise.all(
        statuses.map(async status => {
          try {
            let response;
            if (status === 'ready-for-review') {
              response = await apiClient.get('/tasks/review-queue');
              counts[status] = response.data.data.count || 0;
            } else {
              response = await apiClient.get(
                `/tasks/submissions?status=${status}&limit=1`
              );
              counts[status] =
                response.data.data.pagination?.totalSubmissions || 0;
            }
          } catch (err) {
            console.error(`Error fetching count for ${status}:`, err);
            counts[status] = 0;
          }
        })
      );

      setSubmissionCounts(counts);
    } catch (err) {
      console.error('Error fetching submission counts:', err);
    }
  };

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      setError(null);

      let response;
      if (selectedStatus === 'ready-for-review') {
        // Use the original review queue endpoint for pending submissions
        response = await apiClient.get('/tasks/review-queue');
        setSubmissions(response.data.data.reviewQueue || []);
      } else {
        // Use the new submissions endpoint for approved/rejected
        response = await apiClient.get(
          `/tasks/submissions?status=${selectedStatus}`
        );
        setSubmissions(response.data.data.submissions || []);
      }
    } catch (err) {
      setError('Failed to fetch submissions');
      console.error('Error fetching submissions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async submission => {
    try {
      // Validate feedback for rejection
      if (
        reviewData.action === 'reject' &&
        (!reviewData.feedback || reviewData.feedback.trim().length === 0)
      ) {
        toast.error('Feedback is required when rejecting a submission.');
        return;
      }

      const response = await apiClient.patch(
        `/tasks/${submission.taskId._id}/review`,
        {
          studentId: submission.studentId._id,
          action: reviewData.action,
          feedback: reviewData.feedback || undefined,
          isOutstanding:
            reviewData.action === 'approve' ? reviewData.isOutstanding : false,
        }
      );

      // Show success message with toast
      toast.success(
        `Submission ${reviewData.action === 'approve' ? 'approved' : 'rejected'} successfully!`,
        {
          title:
            reviewData.action === 'approve'
              ? 'Submission Approved! ✅'
              : 'Submission Rejected ❌',
        }
      );

      // Update state optimistically - remove from current list
      setSubmissions(prev => prev.filter(s => s._id !== submission._id));

      // Update counts
      setSubmissionCounts(prev => ({
        ...prev,
        'ready-for-review': Math.max(0, prev['ready-for-review'] - 1),
        [reviewData.action === 'approve' ? 'approved' : 'rejected']:
          prev[reviewData.action === 'approve' ? 'approved' : 'rejected'] + 1,
      }));

      // Close modal and reset form
      setReviewingId(null);
      setReviewData({ action: 'approve', feedback: '', isOutstanding: false });

      // Refresh counts to ensure accuracy
      fetchSubmissionCounts();
    } catch (err) {
      console.error('Error reviewing submission:', err);
      toast.error('Failed to review submission. Please try again.');
    }
  };

  const openReviewModal = submission => {
    setReviewingId(submission._id);
    setReviewData({
      action: 'approve',
      feedback: '',
      isOutstanding: false,
    });
  };

  const closeReviewModal = () => {
    setReviewingId(null);
    setReviewData({ action: 'approve', feedback: '', isOutstanding: false });
  };

  const formatDate = date => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = status => {
    const styles = {
      'ready-for-review': 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return styles[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading submissions...</p>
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
            Error Loading Submissions
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={fetchSubmissions}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                👩‍🏫 Task Review Queue
              </h1>
              <p className="text-xl text-gray-600">
                Review and approve student task submissions
              </p>
            </div>
            <Button
              onClick={() => {
                fetchSubmissions();
                fetchSubmissionCounts();
                toast.info('Refreshed submission data');
              }}
              variant="outline"
              className="ml-4"
              disabled={loading}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
              ) : (
                '🔄'
              )}
              Refresh
            </Button>
          </div>
        </div>

        {/* Status Filter */}
        <div className="mb-6">
          <nav className="flex space-x-8">
            {[
              { id: 'ready-for-review', label: 'Ready for Review', icon: '⏳' },
              { id: 'approved', label: 'Approved', icon: '✅' },
              { id: 'rejected', label: 'Rejected', icon: '❌' },
            ].map(status => {
              const count = submissionCounts[status.id] || 0;
              return (
                <button
                  key={status.id}
                  onClick={() => setSelectedStatus(status.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                    selectedStatus === status.id
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="flex items-center space-x-2">
                    <span>
                      {status.icon} {status.label}
                    </span>
                    {count > 0 && (
                      <span
                        className={`inline-flex items-center justify-center px-2 py-1 text-xs font-bold rounded-full min-w-[20px] h-5 ${
                          selectedStatus === status.id
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Submissions List */}
        {submissions.length === 0 ? (
          <Card>
            <div className="p-12 text-center">
              <div className="text-6xl mb-4">
                {selectedStatus === 'ready-for-review'
                  ? '⏳'
                  : selectedStatus === 'approved'
                    ? '✅'
                    : '❌'}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No{' '}
                {selectedStatus === 'ready-for-review'
                  ? 'pending'
                  : selectedStatus}{' '}
                submissions
              </h3>
              <p className="text-gray-600">
                {selectedStatus === 'ready-for-review'
                  ? 'All caught up! No submissions waiting for review.'
                  : `No ${selectedStatus} submissions to show.`}
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {submissions.map(submission => {
              const task = submission.taskId;
              const student = submission.studentId;

              return (
                <Card
                  key={submission._id}
                  className="hover:shadow-lg transition-shadow"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      {/* Main Content */}
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          <span className="text-2xl">📋</span>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              {task?.title}
                            </h3>
                            <p className="text-sm text-gray-600">
                              by {student?.name || 'Unknown Student'} (
                              {student?.email})
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <span className="text-sm font-medium text-gray-700">
                              Progress:
                            </span>
                            <span className="ml-2 text-blue-600 font-semibold">
                              {submission.progress}%
                            </span>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-700">
                              Points:
                            </span>
                            <span className="ml-2 text-green-600 font-semibold">
                              {task?.points}
                            </span>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-700">
                              Submitted:
                            </span>
                            <span className="ml-2 text-gray-600">
                              {formatDate(submission.submittedForReviewAt)}
                            </span>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-700">
                              Status:
                            </span>
                            <span
                              className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(submission.status)}`}
                            >
                              {submission.status}
                            </span>
                          </div>
                        </div>

                        {/* Task Description */}
                        <div className="mb-4">
                          <span className="text-sm font-medium text-gray-700 block mb-1">
                            Task Description:
                          </span>
                          <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                            {submission.taskId?.description ||
                              'No description available'}
                          </p>
                        </div>

                        {/* Proof Files */}
                        {submission.proofUploads &&
                        submission.proofUploads.length > 0 ? (
                          <div className="mb-4">
                            <span className="text-sm font-medium text-gray-700 block mb-2">
                              📎 Submitted Proof Files (
                              {submission.proofUploads.length}):
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {submission.proofUploads.map((file, index) => {
                                const getFileIcon = mimeType => {
                                  if (mimeType?.startsWith('image/'))
                                    return '🖼️';
                                  if (mimeType === 'application/pdf')
                                    return '📄';
                                  if (mimeType?.startsWith('video/'))
                                    return '🎥';
                                  return '📎';
                                };

                                const formatFileSize = bytes => {
                                  if (!bytes) return 'Unknown size';
                                  const k = 1024;
                                  const sizes = ['B', 'KB', 'MB', 'GB'];
                                  const i = Math.floor(
                                    Math.log(bytes) / Math.log(k)
                                  );
                                  return (
                                    parseFloat(
                                      (bytes / Math.pow(k, i)).toFixed(1)
                                    ) +
                                    ' ' +
                                    sizes[i]
                                  );
                                };

                                return (
                                  <a
                                    key={index}
                                    href={`/api/v1/tasks/proof/${file.filename}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 hover:border-blue-300 transition-colors"
                                  >
                                    <span className="text-2xl mr-3 flex-shrink-0">
                                      {getFileIcon(file.mimeType)}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-blue-900 truncate">
                                        {file.originalName || file.filename}
                                      </p>
                                      <p className="text-xs text-blue-600">
                                        {formatFileSize(file.size)} • Click to
                                        view
                                      </p>
                                    </div>
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="mb-4">
                            <span className="text-sm font-medium text-gray-700 block mb-2">
                              📎 Submitted Proof Files:
                            </span>
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                              <p className="text-sm text-yellow-700">
                                ⚠️ No proof files were submitted with this task.
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Student Reflections */}
                        <div className="mb-4">
                          <span className="text-sm font-medium text-gray-700 block mb-2">
                            💭 Student Reflections:
                          </span>
                          {submission.reflections &&
                          submission.reflections.length > 0 ? (
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                              {submission.reflections.map(
                                (reflection, index) => (
                                  <div
                                    key={index}
                                    className="bg-gray-50 p-3 rounded border-l-4 border-blue-200"
                                  >
                                    <div className="flex justify-between items-start mb-1">
                                      <span className="text-xs text-gray-500">
                                        Progress: {reflection.progress}%
                                      </span>
                                      <span className="text-xs text-gray-500">
                                        {new Date(
                                          reflection.createdAt ||
                                            reflection.date
                                        ).toLocaleDateString()}
                                      </span>
                                    </div>
                                    <p className="text-sm text-gray-700">
                                      {reflection.content}
                                    </p>
                                  </div>
                                )
                              )}
                            </div>
                          ) : (
                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                              <p className="text-sm text-gray-500">
                                📝 No reflections submitted by the student.
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Teacher Feedback */}
                        {submission.teacherFeedback && (
                          <div className="mb-4">
                            <span className="text-sm font-medium text-gray-700 block mb-1">
                              Teacher Feedback:
                            </span>
                            <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                              {submission.teacherFeedback}
                            </p>
                          </div>
                        )}

                        {/* Review Information for approved/rejected */}
                        {(selectedStatus === 'approved' ||
                          selectedStatus === 'rejected') && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            {submission.validatedBy && (
                              <div>
                                <span className="text-sm font-medium text-gray-700">
                                  Reviewed by:
                                </span>
                                <span className="ml-2 text-gray-600">
                                  {submission.validatedBy.name}
                                </span>
                              </div>
                            )}
                            {submission.validatedAt && (
                              <div>
                                <span className="text-sm font-medium text-gray-700">
                                  Reviewed on:
                                </span>
                                <span className="ml-2 text-gray-600">
                                  {formatDate(submission.validatedAt)}
                                </span>
                              </div>
                            )}
                            {submission.pointsAwarded && (
                              <div>
                                <span className="text-sm font-medium text-gray-700">
                                  Points Awarded:
                                </span>
                                <span className="ml-2 text-green-600 font-semibold">
                                  {submission.pointsAwarded}
                                  {submission.bonusPoints > 0 && (
                                    <span className="text-xs text-orange-600 ml-1">
                                      (+{submission.bonusPoints} bonus)
                                    </span>
                                  )}
                                </span>
                              </div>
                            )}
                            {submission.isOutstanding && (
                              <div>
                                <span className="text-sm font-medium text-yellow-700">
                                  🌟 Outstanding Work
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="ml-6 flex flex-col space-y-2">
                        {submission.status === 'ready-for-review' && (
                          <Button
                            size="sm"
                            onClick={() => openReviewModal(submission)}
                            className="bg-orange-600 hover:bg-orange-700"
                          >
                            📝 Review
                          </Button>
                        )}
                        {submission.status !== 'ready-for-review' && (
                          <span className="text-sm text-gray-500 italic">
                            {submission.status === 'approved'
                              ? 'Approved'
                              : 'Rejected'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Review Modal */}
        {reviewingId && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Review Task Submission
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Decision
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="action"
                        value="approve"
                        checked={reviewData.action === 'approve'}
                        onChange={e =>
                          setReviewData(prev => ({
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
                        checked={reviewData.action === 'reject'}
                        onChange={e =>
                          setReviewData(prev => ({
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

                {reviewData.action === 'approve' && (
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={reviewData.isOutstanding}
                        onChange={e =>
                          setReviewData(prev => ({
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Feedback{' '}
                    {reviewData.action === 'reject'
                      ? '(Required)'
                      : '(Optional)'}
                  </label>
                  <textarea
                    value={reviewData.feedback}
                    onChange={e =>
                      setReviewData(prev => ({
                        ...prev,
                        feedback: e.target.value,
                      }))
                    }
                    placeholder={
                      reviewData.action === 'approve'
                        ? 'Great work! Your submission demonstrates...'
                        : 'Please improve the following aspects and resubmit...'
                    }
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
                    maxLength={1000}
                    required={reviewData.action === 'reject'}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {reviewData.feedback.length}/1000 characters
                  </p>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <Button variant="outline" onClick={closeReviewModal}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    const selectedSubmission = submissions.find(
                      s => s._id === reviewingId
                    );
                    if (selectedSubmission) {
                      handleReview(selectedSubmission);
                    }
                  }}
                  disabled={
                    reviewData.action === 'reject' &&
                    (!reviewData.feedback ||
                      reviewData.feedback.trim().length === 0)
                  }
                  className={
                    reviewData.action === 'approve'
                      ? 'bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed'
                      : 'bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed'
                  }
                >
                  {reviewData.action === 'approve' ? 'Approve' : 'Reject'}
                  {reviewData.action === 'reject' &&
                    (!reviewData.feedback ||
                      reviewData.feedback.trim().length === 0) &&
                    ' (Feedback Required)'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherReviewQueue;
