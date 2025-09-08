import React, { useState, useRef } from 'react';
import Button from '../ui/Button';

const ProofSubmissionModal = ({ isOpen, onClose, challenge, onSubmit }) => {
  const [files, setFiles] = useState([]);
  const [reflection, setReflection] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  const maxFiles = 5;
  const maxFileSize = 50 * 1024 * 1024; // 50MB
  const allowedTypes = ['image/*', 'application/pdf', 'video/*'];

  const handleDragEnter = e => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = e => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDragOver = e => {
    e.preventDefault();
  };

  const handleDrop = e => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  const handleFileSelect = e => {
    const selectedFiles = Array.from(e.target.files);
    handleFiles(selectedFiles);
  };

  const handleFiles = newFiles => {
    const validFiles = newFiles.filter(file => {
      // Check file size
      if (file.size > maxFileSize) {
        alert(`File ${file.name} is too large. Maximum size is 50MB.`);
        return false;
      }

      // Check file type
      const isValidType = allowedTypes.some(type => {
        if (type.endsWith('/*')) {
          return file.type.startsWith(type.slice(0, -2));
        }
        return file.type === type;
      });

      if (!isValidType) {
        alert(`File ${file.name} is not a supported format.`);
        return false;
      }

      return true;
    });

    // Add files, respecting the max limit
    setFiles(prev => {
      const combined = [...prev, ...validFiles];
      if (combined.length > maxFiles) {
        alert(`Maximum ${maxFiles} files allowed.`);
        return combined.slice(0, maxFiles);
      }
      return combined;
    });
  };

  const removeFile = index => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = file => {
    if (file.type.startsWith('image/')) return '🖼️';
    if (file.type === 'application/pdf') return '📄';
    if (file.type.startsWith('video/')) return '🎥';
    return '📎';
  };

  const formatFileSize = bytes => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (files.length === 0) {
      alert('Please upload at least one proof file.');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const result = await onSubmit(challenge._id, files, reflection);

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (result.success) {
        // Reset form
        setFiles([]);
        setReflection('');
        onClose();
      } else {
        alert(result.error || 'Failed to submit proof');
      }
    } catch (error) {
      alert('Failed to submit proof. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              {challenge?.progressStatus === 'rejected'
                ? 'Resubmit Proof'
                : 'Submit Proof'}
            </h3>
            <p className="text-sm text-gray-600 mt-1">{challenge?.title}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-semibold"
            disabled={uploading}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Debug info - remove this after testing */}
          {process.env.NODE_ENV === 'development' &&
            challenge?.progressStatus === 'rejected' && (
              <div className="p-2 bg-yellow-100 border border-yellow-300 rounded text-xs">
                <strong>Debug:</strong> Status: {challenge.progressStatus},
                Feedback: {challenge.teacherFeedback || 'NO FEEDBACK'}
              </div>
            )}

          {/* Teacher Feedback for rejected tasks */}
          {challenge?.progressStatus === 'rejected' && (
            <div className="p-4 bg-red-50 border-2 border-red-300 rounded-lg">
              <div className="flex items-center space-x-2 mb-3">
                <span className="text-red-700 text-base font-bold">
                  👨‍🏫 Teacher Feedback
                </span>
              </div>
              {challenge?.teacherFeedback ? (
                <>
                  <div className="bg-white p-3 rounded border border-red-200 mb-3">
                    <p className="text-sm text-red-900 font-medium">
                      {challenge.teacherFeedback}
                    </p>
                  </div>
                  <p className="text-xs text-red-700 font-medium">
                    ⚠️ Please address the feedback above and resubmit your
                    proof.
                  </p>
                </>
              ) : (
                <p className="text-sm text-red-800">
                  Your submission was rejected. Please improve your work and
                  resubmit.
                </p>
              )}
            </div>
          )}

          {/* File Upload Area */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Proof Files * (Max {maxFiles} files, 50MB each)
            </label>

            <div
              className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragging
                  ? 'border-green-400 bg-green-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,application/pdf,video/*"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={uploading}
              />

              <div className="space-y-2">
                <div className="text-4xl">📤</div>
                <div className="text-sm text-gray-600">
                  <span className="font-medium text-green-600">
                    Click to upload
                  </span>{' '}
                  or drag and drop
                </div>
                <div className="text-xs text-gray-500">
                  Images (JPG, PNG, GIF), PDFs, Videos (MP4, WebM, MOV, AVI)
                </div>
              </div>
            </div>
          </div>

          {/* Selected Files */}
          {files.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                Selected Files ({files.length}/{maxFiles})
              </h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      <span className="text-xl flex-shrink-0">
                        {getFileIcon(file)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="text-red-500 hover:text-red-700 text-sm font-medium"
                      disabled={uploading}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reflection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Final Reflection (Optional)
            </label>
            <textarea
              value={reflection}
              onChange={e => setReflection(e.target.value)}
              className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
              rows="4"
              placeholder="Describe what you accomplished, any challenges you faced, and what you learned from this environmental challenge..."
              maxLength="500"
              disabled={uploading}
            />
            <p className="text-xs text-gray-500 mt-1">
              {reflection.length}/500 characters
            </p>
          </div>

          {/* Upload Progress */}
          {uploading && (
            <div>
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={files.length === 0 || uploading}
              className="bg-green-600 hover:bg-green-700"
            >
              {uploading ? (
                <span className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Uploading... {uploadProgress}%</span>
                </span>
              ) : (
                'Submit for Review'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProofSubmissionModal;
