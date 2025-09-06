import React, { useState, useEffect } from 'react';
import { gamificationApi } from '../services/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const TeacherReviewQueue = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('pending');
  const [reviewingId, setReviewingId] = useState(null);
  const [reviewData, setReviewData] = useState({ status: '', teacherNote: '' });

  useEffect(() => {
    fetchSubmissions();
  }, [selectedStatus]);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const response = await gamificationApi.getSubmissions(selectedStatus);
      setSubmissions(response.data.submissions || []);
    } catch (err) {
      setError('Failed to fetch submissions');
      console.error('Error fetching submissions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (submissionId, status, teacherNote = '') => {
    try {
      const response = await gamificationApi.reviewSubmission(submissionId, {
        status,
        teacherNote,
      });

      // Show success message if badges were awarded
      if (response.data.newBadges && response.data.newBadges.length > 0) {
        alert(
          `Submission ${status}! Student earned ${response.data.newBadges.length} new badge(s)!`
        );
      }

      // Refresh the submissions list
      await fetchSubmissions();
      setReviewingId(null);
      setReviewData({ status: '', teacherNote: '' });
    } catch (err) {
      console.error('Error reviewing submission:', err);
      alert('Failed to review submission. Please try again.');
    }
  };

  const openReviewModal = (submissionId, currentStatus) => {
    setReviewingId(submissionId);
    setReviewData({
      status: currentStatus === 'pending' ? 'approved' : currentStatus,
      teacherNote: '',
    });
  };

  const closeReviewModal = () => {
    setReviewingId(null);
    setReviewData({ status: '', teacherNote: '' });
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

  const getCategoryIcon = category => {
    const icons = {
      waste: '♻️',
      water: '💧',
      energy: '⚡',
      biodiversity: '🌿',
    };
    return icons[category] || '🌍';
  };

  const getStatusBadge = status => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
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
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            👩‍🏫 Review Queue
          </h1>
          <p className="text-xl text-gray-600">
            Review and approve student challenge submissions
          </p>
        </div>

        {/* Status Filter */}
        <div className="mb-6">
          <nav className="flex space-x-8">
            {[
              { id: 'pending', label: 'Pending', icon: '⏳' },
              { id: 'approved', label: 'Approved', icon: '✅' },
              { id: 'rejected', label: 'Rejected', icon: '❌' },
            ].map(status => (
              <button
                key={status.id}
                onClick={() => setSelectedStatus(status.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedStatus === status.id
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {status.icon} {status.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Submissions List */}
        {submissions.length === 0 ? (
          <Card>
            <div className="p-12 text-center">
              <div className="text-6xl mb-4">
                {selectedStatus === 'pending'
                  ? '⏳'
                  : selectedStatus === 'approved'
                    ? '✅'
                    : '❌'}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No {selectedStatus} submissions
              </h3>
              <p className="text-gray-600">
                {selectedStatus === 'pending'
                  ? 'All caught up! No submissions waiting for review.'
                  : `No ${selectedStatus} submissions to show.`}
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {submissions.map(submission => {
              const challenge = submission.challengeId;
              const template = challenge?.templateId;
              const student = submission.userId;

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
                          <span className="text-2xl">
                            {getCategoryIcon(template?.category)}
                          </span>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              {template?.title}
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
                              Category:
                            </span>
                            <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                              {template?.category}
                            </span>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-700">
                              Points:
                            </span>
                            <span className="ml-2 text-green-600 font-semibold">
                              {template?.points}
                            </span>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-700">
                              Submitted:
                            </span>
                            <span className="ml-2 text-gray-600">
                              {formatDate(submission.createdAt)}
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

                        {/* Proof Image */}
                        {submission.proofUrl && (
                          <div className="mb-4">
                            <span className="text-sm font-medium text-gray-700 block mb-2">
                              Submitted Proof:
                            </span>
                            <img
                              src={`http://localhost:5000${submission.proofUrl}`}
                              alt="Submission proof"
                              className="max-w-xs h-auto rounded-lg border"
                              onError={e => {
                                e.target.style.display = 'none';
                              }}
                            />
                          </div>
                        )}

                        {/* Teacher Note */}
                        {submission.teacherNote && (
                          <div className="mb-4">
                            <span className="text-sm font-medium text-gray-700 block mb-1">
                              Teacher Note:
                            </span>
                            <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                              {submission.teacherNote}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="ml-6 flex flex-col space-y-2">
                        {submission.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() =>
                                openReviewModal(submission._id, 'approved')
                              }
                              className="bg-green-600 hover:bg-green-700"
                            >
                              ✅ Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                openReviewModal(submission._id, 'rejected')
                              }
                              className="border-red-300 text-red-600 hover:bg-red-50"
                            >
                              ❌ Reject
                            </Button>
                          </>
                        )}
                        {submission.status !== 'pending' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              openReviewModal(submission._id, submission.status)
                            }
                          >
                            📝 Edit Review
                          </Button>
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
                Review Submission
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Decision
                  </label>
                  <select
                    value={reviewData.status}
                    onChange={e =>
                      setReviewData({ ...reviewData, status: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="approved">✅ Approve</option>
                    <option value="rejected">❌ Reject</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Note to Student (Optional)
                  </label>
                  <textarea
                    value={reviewData.teacherNote}
                    onChange={e =>
                      setReviewData({
                        ...reviewData,
                        teacherNote: e.target.value,
                      })
                    }
                    placeholder="Provide feedback to help the student improve..."
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
                    maxLength={1000}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {reviewData.teacherNote.length}/1000 characters
                  </p>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <Button variant="outline" onClick={closeReviewModal}>
                  Cancel
                </Button>
                <Button
                  onClick={() =>
                    handleReview(
                      reviewingId,
                      reviewData.status,
                      reviewData.teacherNote
                    )
                  }
                  className={
                    reviewData.status === 'approved'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }
                >
                  {reviewData.status === 'approved' ? 'Approve' : 'Reject'}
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
