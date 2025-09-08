import { create } from 'zustand';
import { apiClient } from '../services/api';

const useChallengeStore = create((set, get) => ({
  // State
  challenges: {
    available: [],
    inProgress: [],
    submitted: [],
    completed: [],
  },
  loading: false,
  error: null,

  // Actions
  setLoading: loading => set({ loading }),
  setError: error => set({ error }),

  // Fetch all challenges and categorize them
  fetchChallenges: async () => {
    try {
      set({ loading: true, error: null });

      const response = await apiClient.get('/tasks');
      const tasks = response.data.data.tasks || [];

      // Categorize tasks based on their status
      const categorized = {
        available: tasks.filter(
          task =>
            task.status === 'active' &&
            !task.isAcceptedByMe &&
            !task.isDeclinedByMe
        ),
        inProgress: tasks.filter(
          task =>
            task.isAcceptedByMe &&
            (task.progressStatus === 'accepted' ||
              task.progressStatus === 'in-progress' ||
              task.progressStatus === 'rejected')
        ),
        submitted: tasks.filter(
          task => task.progressStatus === 'ready-for-review'
        ),
        completed: tasks.filter(task => task.progressStatus === 'approved'),
      };

      set({ challenges: categorized, loading: false });
    } catch (error) {
      console.error('Error fetching challenges:', error);
      set({
        error: error.response?.data?.message || 'Failed to fetch challenges',
        loading: false,
      });
    }
  },

  // Accept/Start a challenge
  startChallenge: async challengeId => {
    try {
      // Accept the challenge first
      await apiClient.post(`/tasks/${challengeId}/accept`);

      // Start the challenge
      await apiClient.post(`/tasks/${challengeId}/start`);

      // Update state optimistically
      const { challenges } = get();
      const challengeToMove = challenges.available.find(
        c => c._id === challengeId
      );

      if (challengeToMove) {
        set({
          challenges: {
            ...challenges,
            available: challenges.available.filter(c => c._id !== challengeId),
            inProgress: [
              ...challenges.inProgress,
              {
                ...challengeToMove,
                isAcceptedByMe: true,
                progressStatus: 'in-progress',
                progress: 0,
                startedAt: new Date().toISOString(),
              },
            ],
          },
        });
      }

      return { success: true };
    } catch (error) {
      console.error('Error starting challenge:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to start challenge',
      };
    }
  },

  // Submit proof for a challenge
  submitProof: async (challengeId, files, reflection) => {
    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('proofs', file);
      });
      if (reflection) {
        formData.append('reflection', reflection);
      }

      await apiClient.post(`/tasks/${challengeId}/proof`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000, // 2 minutes for file uploads
      });

      // Update state optimistically
      const { challenges } = get();
      const challengeToMove = challenges.inProgress.find(
        c => c._id === challengeId
      );

      if (challengeToMove) {
        set({
          challenges: {
            ...challenges,
            inProgress: challenges.inProgress.filter(
              c => c._id !== challengeId
            ),
            submitted: [
              ...challenges.submitted,
              {
                ...challengeToMove,
                progressStatus: 'ready-for-review',
                progress: 100,
                submittedForReviewAt: new Date().toISOString(),
                proofUploads: files.map(file => ({
                  filename: file.name,
                  originalName: file.name,
                  mimeType: file.type,
                  size: file.size,
                })),
              },
            ],
          },
        });
      }

      return { success: true };
    } catch (error) {
      console.error('Error submitting proof:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to submit proof',
      };
    }
  },

  // Update progress for a challenge
  updateProgress: async (challengeId, progress, reflection) => {
    try {
      await apiClient.patch(`/tasks/${challengeId}/progress`, {
        progress,
        reflection: reflection || undefined,
      });

      // Update state
      const { challenges } = get();
      const updatedInProgress = challenges.inProgress.map(challenge => {
        if (challenge._id === challengeId) {
          return {
            ...challenge,
            progress,
            reflections: reflection
              ? [
                  ...(challenge.reflections || []),
                  {
                    content: reflection,
                    progress,
                    createdAt: new Date().toISOString(),
                  },
                ]
              : challenge.reflections,
          };
        }
        return challenge;
      });

      set({
        challenges: {
          ...challenges,
          inProgress: updatedInProgress,
        },
      });

      return { success: true };
    } catch (error) {
      console.error('Error updating progress:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update progress',
      };
    }
  },

  // Get challenges by category
  getChallengesByCategory: category => {
    const { challenges } = get();
    return challenges[category] || [];
  },

  // Get challenge counts
  getChallengeCounts: () => {
    const { challenges } = get();
    return {
      available: challenges.available.length,
      inProgress: challenges.inProgress.length,
      submitted: challenges.submitted.length,
      completed: challenges.completed.length,
    };
  },
}));

export default useChallengeStore;
