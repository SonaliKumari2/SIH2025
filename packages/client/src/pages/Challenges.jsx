import React, { useState, useEffect } from 'react';
import useAuthStore from '../stores/authStore';
import useChallengeStore from '../stores/challengeStore';
import ChallengeTabs from '../components/challenges/ChallengeTabs';
import ChallengeCard from '../components/challenges/ChallengeCard';
import ProofSubmissionModal from '../components/challenges/ProofSubmissionModal';
import ProgressUpdateModal from '../components/challenges/ProgressUpdateModal';
import { useToast } from '../components/ui/Toast';

const Challenges = () => {
  const { user } = useAuthStore();
  const {
    challenges,
    loading,
    error,
    fetchChallenges,
    startChallenge,
    submitProof,
    updateProgress,
    getChallengeCounts,
  } = useChallengeStore();

  const toast = useToast();

  const [activeTab, setActiveTab] = useState('available');
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState(null);

  useEffect(() => {
    fetchChallenges();
  }, [fetchChallenges]);

  const handleStartChallenge = async challengeId => {
    const result = await startChallenge(challengeId);

    if (result.success) {
      toast.success('Challenge started successfully!', {
        title: 'Challenge Started! 🚀',
      });
      // Switch to in-progress tab to show the started challenge
      setActiveTab('inProgress');
    } else {
      toast.error(result.error || 'Failed to start challenge');
    }
  };

  const handleSubmitProof = challenge => {
    setSelectedChallenge(challenge);
    setProofModalOpen(true);
  };

  const handleUpdateProgress = challenge => {
    setSelectedChallenge(challenge);
    setProgressModalOpen(true);
  };

  const handleProofSubmission = async (challengeId, files, reflection) => {
    const result = await submitProof(challengeId, files, reflection);

    if (result.success) {
      toast.success(
        'Proof submitted successfully! Your teacher will review it soon.',
        {
          title: 'Submission Complete! 📤',
        }
      );
      setActiveTab('submitted');
    } else {
      toast.error(result.error || 'Failed to submit proof');
    }

    return result;
  };

  const handleProgressUpdate = async (challengeId, progress, reflection) => {
    const result = await updateProgress(challengeId, progress, reflection);

    if (result.success) {
      toast.success(`Progress updated to ${progress}%!`, {
        title: 'Progress Updated! 📈',
      });

      // If progress is 100%, suggest submitting proof
      if (progress >= 100) {
        setTimeout(() => {
          toast.info('You can now submit proof for teacher review!', {
            title: 'Ready for Submission! 🎉',
          });
        }, 1000);
      }
    } else {
      toast.error(result.error || 'Failed to update progress');
    }

    return result;
  };

  const getCurrentChallenges = () => {
    return challenges[activeTab] || [];
  };

  const counts = getChallengeCounts();

  const getEmptyStateContent = () => {
    switch (activeTab) {
      case 'available':
        return {
          icon: '🌱',
          title: 'No challenges available right now',
          description:
            'Check back later for new environmental challenges from your teachers!',
        };
      case 'inProgress':
        return {
          icon: '🚀',
          title: 'No challenges in progress',
          description:
            'Start a challenge from the Available tab to begin your environmental journey!',
        };
      case 'submitted':
        return {
          icon: '⏳',
          title: "You haven't submitted any tasks yet",
          description:
            'Complete challenges and submit proof to show your environmental impact!',
        };
      case 'completed':
        return {
          icon: '🏆',
          title: 'No completed challenges yet',
          description:
            'Keep working on your challenges to earn points and make a difference!',
        };
      default:
        return {
          icon: '📋',
          title: 'No challenges found',
          description: 'Check back later for new challenges!',
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-500 border-t-transparent mx-auto mb-6"></div>
          <p className="text-xl text-gray-700 font-medium">
            Loading your environmental challenges...
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Preparing your journey to make a difference! 🌱
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="text-red-500 text-6xl mb-6">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Oops! Something went wrong
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchChallenges}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const currentChallenges = getCurrentChallenges();
  const emptyState = getEmptyStateContent();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-4">
            🌍 Environmental Challenges
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
            Join the movement for environmental change! Complete challenges,
            earn points, and make a real impact on our planet. Every action
            counts! 🌱
          </p>
        </div>

        {/* Challenge Tabs */}
        <ChallengeTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          counts={counts}
        />

        {/* Challenges Grid */}
        {currentChallenges.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-8xl mb-6">{emptyState.icon}</div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">
              {emptyState.title}
            </h3>
            <p className="text-gray-600 text-lg max-w-md mx-auto leading-relaxed">
              {emptyState.description}
            </p>
            {activeTab !== 'available' && (
              <button
                onClick={() => setActiveTab('available')}
                className="mt-6 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Browse Available Challenges
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Results count */}
            <div className="mb-6">
              <p className="text-gray-600 text-sm">
                Showing {currentChallenges.length} challenge
                {currentChallenges.length !== 1 ? 's' : ''}
              </p>
            </div>

            {/* Challenges Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {currentChallenges.map(challenge => (
                <ChallengeCard
                  key={challenge._id}
                  challenge={challenge}
                  onStartChallenge={handleStartChallenge}
                  onSubmitProof={handleSubmitProof}
                  onUpdateProgress={handleUpdateProgress}
                />
              ))}
            </div>
          </>
        )}

        {/* Modals */}
        <ProofSubmissionModal
          isOpen={proofModalOpen}
          onClose={() => setProofModalOpen(false)}
          challenge={selectedChallenge}
          onSubmit={handleProofSubmission}
        />

        <ProgressUpdateModal
          isOpen={progressModalOpen}
          onClose={() => setProgressModalOpen(false)}
          challenge={selectedChallenge}
          onSubmit={handleProgressUpdate}
        />
      </div>
    </div>
  );
};

export default Challenges;
