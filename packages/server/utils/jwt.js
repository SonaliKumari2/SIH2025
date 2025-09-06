const jwt = require('jsonwebtoken');

/**
 * Generate JWT token
 */
const generateToken = (userId, role) => {
  const payload = {
    userId,
    role,
    iat: Math.floor(Date.now() / 1000),
  };

  const options = {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    issuer: 'ecoquest',
    audience: 'ecoquest-users',
  };

  return jwt.sign(payload, process.env.JWT_SECRET, options);
};

/**
 * Verify JWT token
 */
const verifyToken = token => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'ecoquest',
      audience: 'ecoquest-users',
    });
  } catch (error) {
    throw new Error(`Invalid token: ${error.message}`);
  }
};

/**
 * Decode JWT token without verification (for debugging)
 */
const decodeToken = token => {
  return jwt.decode(token);
};

/**
 * Get token expiration time
 */
const getTokenExpiration = token => {
  const decoded = decodeToken(token);
  return decoded ? new Date(decoded.exp * 1000) : null;
};

/**
 * Check if token is expired
 */
const isTokenExpired = token => {
  const expiration = getTokenExpiration(token);
  return expiration ? expiration < new Date() : true;
};

module.exports = {
  generateToken,
  verifyToken,
  decodeToken,
  getTokenExpiration,
  isTokenExpired,
};
