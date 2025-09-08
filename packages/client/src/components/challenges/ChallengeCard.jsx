import React from 'react';
import Button from '../ui/Button';

const ChallengeCard = ({
  challenge,
  onStartChallenge,
  onSubmitProof,
  onUpdateProgress,
}) => {
  const getDifficultyBadge = points => {
    if (points <= 50) {
      return {
        label: 'Easy',
        color: 'bg-green-100 text-green-800',
        icon: '🟢',
      };
    } else if (points <= 150) {
      return {
        label: 'Medium',
        color: 'bg-yellow-100 text-yellow-800',
        icon: '🟡',
      };
    } else {
      return { label: 'Hard', color: 'bg-red-100 text-red-800', icon: '🔴' };
    }
  };

  const getDuration = points => {
    // Estimate duration based on points
    if (points <= 50) return '2-4 hours';
    if (points <= 150) return '1-2 days';
    return '3-5 days';
  };

  const getStatusInfo = () => {
    if (challenge.progressStatus === 'approved') {
      return {
        status: 'Verified ✓',
        color: 'bg-green-100 text-green-800 border-green-200',
        buttonText: 'Completed',
        buttonColor: 'bg-green-600',
        disabled: true,
      };
    } else if (challenge.progressStatus === 'ready-for-review') {
      return {
        status: 'Pending Verification',
        color: 'bg-purple-100 text-purple-800 border-purple-200',
        buttonText: 'Under Review',
        buttonColor: 'bg-gray-400',
        disabled: true,
      };
    } else if (challenge.progressStatus === 'rejected') {
      return {
        status: 'Needs Improvement',
        color: 'bg-red-100 text-red-800 border-red-200',
        buttonText: 'View Feedback & Resubmit',
        buttonColor: 'bg-red-600 hover:bg-red-700',
        disabled: false,
      };
    } else if (
      challenge.progressStatus === 'in-progress' ||
      challenge.isAcceptedByMe
    ) {
      return {
        status: `${challenge.progress || 0}% Complete`,
        color: 'bg-orange-100 text-orange-800 border-orange-200',
        buttonText:
          challenge.progress >= 100 ? 'Submit Proof' : 'Update Progress',
        buttonColor:
          challenge.progress >= 100
            ? 'bg-green-600 hover:bg-green-700'
            : 'bg-orange-600 hover:bg-orange-700',
        disabled: false,
      };
    } else {
      return {
        status: 'Available',
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        buttonText: 'Start Challenge',
        buttonColor: 'bg-blue-600 hover:bg-blue-700',
        disabled: false,
      };
    }
  };

  const formatDate = dateString => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const difficulty = getDifficultyBadge(challenge.points);
  const duration = getDuration(challenge.points);
  const statusInfo = getStatusInfo();

  const handleButtonClick = () => {
    if (
      challenge.progressStatus === 'approved' ||
      challenge.progressStatus === 'ready-for-review'
    ) {
      return; // Disabled states
    }

    if (challenge.progressStatus === 'rejected') {
      // For rejected tasks, allow resubmission
      onSubmitProof(challenge);
    } else if (
      challenge.progressStatus === 'in-progress' ||
      challenge.isAcceptedByMe
    ) {
      if (challenge.progress >= 100) {
        onSubmitProof(challenge);
      } else {
        onUpdateProgress(challenge);
      }
    } else {
      onStartChallenge(challenge._id);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-gray-200 group">
      <div className="p-6">
        {/* Header with status and points */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🌱</span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium border ${statusInfo.color}`}
            >
              {statusInfo.status}
            </span>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {challenge.points}
            </div>
            <div className="text-xs text-gray-500">points</div>
          </div>
        </div>

        {/* Title and description */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-green-700 transition-colors">
          {challenge.title}
        </h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">
          {challenge.description}
        </p>

        {/* Challenge metadata */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <span
              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${difficulty.color}`}
            >
              {difficulty.icon} {difficulty.label}
            </span>
            <span className="text-xs text-gray-500 flex items-center">
              🕒 {duration}
            </span>
          </div>
        </div>

        {/* Progress bar for in-progress tasks */}
        {(challenge.progressStatus === 'in-progress' ||
          challenge.isAcceptedByMe) && (
          <div className="mb-4">
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span>Progress</span>
              <span>{challenge.progress || 0}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-orange-500 to-orange-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${challenge.progress || 0}%` }}
              />
            </div>
          </div>
        )}

        {/* Debug info for rejected tasks - remove after testing */}
        {process.env.NODE_ENV === 'development' &&
          challenge.progressStatus === 'rejected' && (
            <div className="mb-2 p-2 bg-yellow-100 border border-yellow-300 rounded text-xs">
              <strong>Debug:</strong> Status: {challenge.progressStatus},
              Feedback: {challenge.teacherFeedback || 'NO FEEDBACK'}
            </div>
          )}

        {/* Teacher Feedback for rejected tasks */}
        {challenge.progressStatus === 'rejected' && (
          <div className="mb-4 p-3 bg-red-50 border-2 border-red-300 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-red-700 text-sm font-bold">
                👨‍🏫 Teacher Feedback:
              </span>
            </div>
            {challenge.teacherFeedback ? (
              <p className="text-sm text-red-900 font-medium">
                {challenge.teacherFeedback}
              </p>
            ) : (
              <p className="text-sm text-red-800">
                Your submission was rejected. Please improve and resubmit.
              </p>
            )}
          </div>
        )}

        {/* Metadata footer */}
        <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
          <span>By: {challenge.assignedBy?.name || 'Teacher'}</span>
          <span>Created: {formatDate(challenge.createdAt)}</span>
        </div>

        {/* Action button */}
        <Button
          onClick={handleButtonClick}
          disabled={statusInfo.disabled}
          className={`w-full ${statusInfo.buttonColor} ${statusInfo.disabled ? 'cursor-not-allowed opacity-60' : ''} transition-all duration-200`}
        >
          <span className="flex items-center justify-center space-x-2">
            {statusInfo.buttonText === 'Start Challenge' && <span>🚀</span>}
            {statusInfo.buttonText === 'Update Progress' && <span>📝</span>}
            {statusInfo.buttonText === 'Submit Proof' && <span>📤</span>}
            {statusInfo.buttonText === 'View Feedback & Resubmit' && (
              <span>🔄</span>
            )}
            {statusInfo.buttonText === 'Under Review' && <span>⏳</span>}
            {statusInfo.buttonText === 'Completed' && <span>✅</span>}
            <span>{statusInfo.buttonText}</span>
          </span>
        </Button>

        {/* Additional info for submitted/completed */}
        {challenge.submittedForReviewAt && (
          <div className="mt-2 text-xs text-gray-500 text-center">
            Submitted: {formatDate(challenge.submittedForReviewAt)}
          </div>
        )}
        {challenge.completedAt && (
          <div className="mt-2 text-xs text-green-600 text-center font-medium">
            Approved: {formatDate(challenge.completedAt)}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChallengeCard;
