import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important: This enables cookies to be sent
});

// Request interceptor
apiClient.interceptors.request.use(
  config => {
    // No need to manually add auth token since we're using cookies with withCredentials
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  response => {
    return response;
  },
  error => {
    if (error.response?.status === 401) {
      // Handle unauthorized access - redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Gamification API services
export const gamificationApi = {
  // Challenge Templates (Teacher/Admin)
  createTemplate: data => apiClient.post('/challenges/templates', data),
  getTemplates: () => apiClient.get('/challenges/templates'),
  updateTemplate: (id, data) =>
    apiClient.patch(`/challenges/templates/${id}`, data),
  deleteTemplate: id => apiClient.delete(`/challenges/templates/${id}`),

  // Challenge Instances (Teacher/Admin)
  createInstance: data => apiClient.post('/challenges/instances', data),

  // Submissions
  getSubmissions: (status = 'pending') =>
    apiClient.get(`/submissions?status=${status}`),
  reviewSubmission: (id, data) => apiClient.patch(`/submissions/${id}`, data),
  createSubmission: data => {
    const formData = new FormData();
    formData.append('challengeId', data.challengeId);
    if (data.proof) {
      formData.append('proof', data.proof);
    }
    return apiClient.post('/submissions', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Student APIs
  getAvailableChallenges: () => apiClient.get('/challenges/available'),
  getMyPoints: () => apiClient.get('/users/me/points'),
  getMyBadges: () => apiClient.get('/users/me/badges'),
};

// Leaderboard API services
export const leaderboardApi = {
  getUserLeaderboard: (scope = 'global', window = 'weekly', format = 'json') =>
    apiClient.get(
      `/leaderboards/users?scope=${scope}&window=${window}&format=${format}`
    ),
  getSchoolLeaderboard: (window = 'weekly', format = 'json') =>
    apiClient.get(`/leaderboards/schools?window=${window}&format=${format}`),
  clearCache: () => apiClient.delete('/leaderboards/cache/clear'),
};
