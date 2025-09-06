import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { gamificationApi } from '../services/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const ChallengeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [proofFile, setProofFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    fetchChallengeDetails();
  }, [id]);

  useEffect(() => {
    // Create preview URL for selected file
    if (proofFile) {
      const url = URL.createObjectURL(proofFile);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [proofFile]);

  const fetchChallengeDetails = async () => {
    try {
      setLoading(true);
      // Since we don't have a specific endpoint for challenge details,
      // we'll get it from the available challenges list
      const response = await gamificationApi.getAvailableChallenges();
      const foundChallenge = response.data.challenges?.find(c => c._id === id);

      if (!foundChallenge) {
        setError('Challenge not found');
        return;
      }

      setChallenge(foundChallenge);
    } catch (err) {
      setError('Failed to fetch challenge details');
      console.error('Error fetching challenge:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = e => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
      ];
      if (!allowedTypes.includes(file.type)) {
        alert('Please select a valid image file (JPEG, PNG, or WebP)');
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      setProofFile(file);
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();

    const template = challenge?.templateId;
    if (template?.requiresProof && !proofFile) {
      alert('This challenge requires proof. Please upload an image.');
      return;
    }

    try {
      setSubmitting(true);

      const submissionData = {
        challengeId: challenge._id,
      };

      if (proofFile) {
        submissionData.proof = proofFile;
      }

      await gamificationApi.createSubmission(submissionData);
      setSubmitSuccess(true);

      // Show success message and redirect after delay
      setTimeout(() => {
        navigate('/challenges');
      }, 3000);
    } catch (err) {
      console.error('Error submitting challenge:', err);
      const errorMessage =
        err.response?.data?.message || 'Failed to submit challenge';
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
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

  const formatDate = date => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isExpired = endDate => {
    return new Date(endDate) < new Date();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading challenge...</p>
        </div>
      </div>
    );
  }

  if (error || !challenge) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Challenge Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            {error || "The challenge you're looking for doesn't exist."}
          </p>
          <Link to="/challenges">
            <Button>Back to Challenges</Button>
          </Link>
        </div>
      </div>
    );
  }

  const template = challenge.templateId;
  const expired = isExpired(challenge.endAt);

  if (submitSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-green-600 text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Challenge Submitted!
          </h2>
          <p className="text-gray-600 mb-4">
            Your submission has been received and is pending review. You'll earn{' '}
            {template?.points} points once it's approved!
          </p>
          <p className="text-sm text-gray-500">Redirecting to challenges...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            to="/challenges"
            className="inline-flex items-center text-green-600 hover:text-green-700"
          >
            ← Back to Challenges
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card>
              <div className="p-8">
                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <span className="text-3xl">
                      {getCategoryIcon(template?.category)}
                    </span>
                    <div>
                      <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                        {template?.category}
                      </span>
                      {expired && (
                        <span className="ml-2 px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                          Expired
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-600">
                      {template?.points} pts
                    </div>
                    {template?.requiresProof && (
                      <div className="text-sm text-gray-500">
                        📸 Proof required
                      </div>
                    )}
                  </div>
                </div>

                {/* Title and Description */}
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  {template?.title}
                </h1>
                <div className="prose max-w-none text-gray-600 mb-8">
                  <p className="text-lg leading-relaxed">
                    {template?.description}
                  </p>
                </div>

                {/* Challenge Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">
                      Timeline
                    </h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div>
                        <strong>Starts:</strong> {formatDate(challenge.startAt)}
                      </div>
                      <div>
                        <strong>Ends:</strong> {formatDate(challenge.endAt)}
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">
                      Submission Rules
                    </h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div>
                        <strong>Max submissions:</strong>{' '}
                        {challenge.maxSubmissionsPerUser || 'Unlimited'}
                      </div>
                      <div>
                        <strong>Visibility:</strong> {challenge.visibility}
                      </div>
                      <div>
                        <strong>Proof required:</strong>{' '}
                        {template?.requiresProof ? 'Yes' : 'No'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submission Form */}
                {!expired && (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="border-t pt-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4">
                        Submit Your Entry
                      </h3>

                      {template?.requiresProof && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Upload Proof Image *
                          </label>
                          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-green-400 transition-colors">
                            <div className="space-y-1 text-center">
                              {previewUrl ? (
                                <div className="mb-4">
                                  <img
                                    src={previewUrl}
                                    alt="Preview"
                                    className="mx-auto h-32 w-auto rounded-lg"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setProofFile(null);
                                      setPreviewUrl(null);
                                    }}
                                    className="mt-2 text-sm text-red-600 hover:text-red-700"
                                  >
                                    Remove image
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <div className="text-4xl mb-2">📸</div>
                                  <div className="flex text-sm text-gray-600">
                                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-green-600 hover:text-green-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-green-500">
                                      <span>Upload a file</span>
                                      <input
                                        type="file"
                                        className="sr-only"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                      />
                                    </label>
                                    <p className="pl-1">or drag and drop</p>
                                  </div>
                                  <p className="text-xs text-gray-500">
                                    PNG, JPG, WebP up to 5MB
                                  </p>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="pt-4">
                        <Button
                          type="submit"
                          disabled={
                            submitting ||
                            (template?.requiresProof && !proofFile)
                          }
                          className="w-full"
                        >
                          {submitting ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Submitting...
                            </>
                          ) : (
                            'Submit Challenge'
                          )}
                        </Button>
                      </div>
                    </div>
                  </form>
                )}

                {expired && (
                  <div className="border-t pt-6">
                    <div className="bg-red-50 border border-red-200 rounded-md p-4">
                      <div className="flex">
                        <div className="text-red-400 text-xl mr-3">⏰</div>
                        <div>
                          <h3 className="text-sm font-medium text-red-800">
                            Challenge Expired
                          </h3>
                          <p className="mt-1 text-sm text-red-700">
                            This challenge ended on{' '}
                            {formatDate(challenge.endAt)}. Check out other
                            active challenges!
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Quick Info
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Points</span>
                    <span className="font-semibold text-green-600">
                      {template?.points}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Category</span>
                    <span className="font-semibold">{template?.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status</span>
                    <span
                      className={`font-semibold ${expired ? 'text-red-600' : 'text-green-600'}`}
                    >
                      {expired ? 'Expired' : 'Active'}
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Tips for Success
                  </h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Read the description carefully</li>
                    {template?.requiresProof && (
                      <li>• Take clear, relevant photos</li>
                    )}
                    <li>• Submit before the deadline</li>
                    <li>• Follow your school's guidelines</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChallengeDetail;
