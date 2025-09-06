// User roles and permissions
export const ROLES = {
  STUDENT: 'student',
  TEACHER: 'teacher',
  ADMIN: 'admin',
  MODERATOR: 'moderator',
};

// Challenge categories
export const CHALLENGE_CATEGORIES = {
  TRANSPORTATION: 'transportation',
  ENERGY: 'energy',
  WASTE: 'waste',
  FOOD: 'food',
  WATER: 'water',
  CONSUMPTION: 'consumption',
};

// Environmental impact categories
export const IMPACT_CATEGORIES = {
  CARBON_FOOTPRINT: 'carbon_footprint',
  WATER_USAGE: 'water_usage',
  WASTE_GENERATION: 'waste_generation',
  ENERGY_CONSUMPTION: 'energy_consumption',
};

// API endpoints
export const API_ENDPOINTS = {
  HEALTH: '/health',
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
  },
  USERS: {
    PROFILE: '/users/profile',
    UPDATE: '/users/update',
    DELETE: '/users/delete',
  },
  CHALLENGES: {
    LIST: '/challenges',
    CREATE: '/challenges',
    JOIN: '/challenges/:id/join',
    COMPLETE: '/challenges/:id/complete',
  },
  IMPACT: {
    TRACK: '/impact/track',
    ANALYTICS: '/impact/analytics',
    HISTORY: '/impact/history',
  },
};

// Validation constants
export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 30,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^\+?[\d\s\-\(\)]+$/,
};

// Carbon footprint conversion factors (kg CO2 per unit)
export const CARBON_FACTORS = {
  ELECTRICITY: 0.5, // kg CO2 per kWh
  GASOLINE: 2.3, // kg CO2 per liter
  NATURAL_GAS: 1.9, // kg CO2 per cubic meter
  FLIGHT: 0.285, // kg CO2 per km
  TRAIN: 0.041, // kg CO2 per km
  BUS: 0.089, // kg CO2 per km
  CAR: 0.192, // kg CO2 per km
};

// Utility functions
export const formatDate = date => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatNumber = (number, decimals = 2) => {
  return Number(number).toFixed(decimals);
};

export const calculateCarbonFootprint = (activity, amount, factor) => {
  return amount * (factor || CARBON_FACTORS[activity] || 0);
};

export const validateEmail = email => {
  return VALIDATION.EMAIL_REGEX.test(email);
};

export const validatePassword = password => {
  return password.length >= VALIDATION.PASSWORD_MIN_LENGTH;
};

export const generateId = () => {
  return Math.random().toString(36).substr(2, 9);
};

// Error messages
export const ERROR_MESSAGES = {
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Please enter a valid email address',
  PASSWORD_TOO_SHORT: `Password must be at least ${VALIDATION.PASSWORD_MIN_LENGTH} characters long`,
  USERNAME_TOO_SHORT: `Username must be at least ${VALIDATION.USERNAME_MIN_LENGTH} characters long`,
  USERNAME_TOO_LONG: `Username must be no more than ${VALIDATION.USERNAME_MAX_LENGTH} characters long`,
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
};

// Success messages
export const SUCCESS_MESSAGES = {
  PROFILE_UPDATED: 'Profile updated successfully',
  CHALLENGE_JOINED: 'Challenge joined successfully',
  CHALLENGE_COMPLETED: 'Challenge completed! Great job!',
  IMPACT_TRACKED: 'Environmental impact tracked successfully',
  ACCOUNT_CREATED: 'Account created successfully',
  LOGIN_SUCCESS: 'Welcome back!',
  LOGOUT_SUCCESS: 'Logged out successfully',
};
