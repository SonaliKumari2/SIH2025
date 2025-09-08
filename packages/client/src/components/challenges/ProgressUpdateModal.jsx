import React, { useState } from 'react';
import Button from '../ui/Button';
import './slider.css';

const ProgressUpdateModal = ({ isOpen, onClose, challenge, onSubmit }) => {
  const [progress, setProgress] = useState(challenge?.progress || 0);
  const [reflection, setReflection] = useState('');
  const [updating, setUpdating] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();

    if (progress < (challenge?.progress || 0)) {
      alert('Progress cannot go backwards!');
      return;
    }

    setUpdating(true);

    try {
      const result = await onSubmit(challenge._id, progress, reflection);

      if (result.success) {
        setReflection('');
        onClose();
      } else {
        alert(result.error || 'Failed to update progress');
      }
    } catch (error) {
      alert('Failed to update progress. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Update Progress
            </h3>
            <p className="text-sm text-gray-600 mt-1">{challenge?.title}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-semibold"
            disabled={updating}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Progress Slider */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Progress ({progress}%)
            </label>
            <div className="space-y-4">
              <input
                type="range"
                min={challenge?.progress || 0}
                max="100"
                step="5"
                value={progress}
                onChange={e => setProgress(parseInt(e.target.value))}
                className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                disabled={updating}
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>Current: {challenge?.progress || 0}%</span>
                <span>Target: {progress}%</span>
                <span>Complete: 100%</span>
              </div>

              {/* Visual progress bar */}
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-orange-500 to-orange-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Reflection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reflection (Optional)
            </label>
            <textarea
              value={reflection}
              onChange={e => setReflection(e.target.value)}
              className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              rows="4"
              placeholder="Share your thoughts on the progress so far, what you've learned, or any challenges you've faced..."
              maxLength="500"
              disabled={updating}
            />
            <p className="text-xs text-gray-500 mt-1">
              {reflection.length}/500 characters
            </p>
          </div>

          {/* Progress Milestone Messages */}
          {progress >= 100 && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <span className="text-green-600 text-xl">🎉</span>
                <div>
                  <p className="text-sm font-medium text-green-800">
                    Congratulations! You've completed the challenge!
                  </p>
                  <p className="text-xs text-green-700 mt-1">
                    After updating, you'll be able to submit proof for teacher
                    review.
                  </p>
                </div>
              </div>
            </div>
          )}

          {progress >= 75 && progress < 100 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <span className="text-yellow-600 text-xl">🚀</span>
                <p className="text-sm text-yellow-800">
                  Great progress! You're almost there!
                </p>
              </div>
            </div>
          )}

          {progress >= 50 && progress < 75 && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <span className="text-blue-600 text-xl">💪</span>
                <p className="text-sm text-blue-800">
                  You're halfway there! Keep up the excellent work!
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={updating}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updating}
              className={
                progress >= 100
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-orange-600 hover:bg-orange-700'
              }
            >
              {updating ? (
                <span className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Updating...</span>
                </span>
              ) : progress >= 100 ? (
                'Ready for Proof Submission'
              ) : (
                'Update Progress'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProgressUpdateModal;
