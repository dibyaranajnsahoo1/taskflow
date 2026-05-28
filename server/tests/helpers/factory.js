const User = require('../../models/User');
const { generateAccessToken, generateRefreshToken } = require('../../utils/generateToken');

const createTestUser = async (overrides = {}) => {
  const data = {
    name:     'Test User',
    email:    `testuser_${Date.now()}_${Math.random().toString(36).slice(2)}@example.com`,
    password: 'password123',
    role:     'user',
    ...overrides
  };
  const user         = await User.create(data);
  const token        = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken  = refreshToken;
  await user.save({ validateBeforeSave: false });
  return { user, token, refreshToken };
};

const createAdminUser = async (overrides = {}) =>
  createTestUser({
    name:  'Admin User',
    email: `admin_${Date.now()}_${Math.random().toString(36).slice(2)}@example.com`,
    role:  'admin',
    ...overrides
  });

module.exports = { createTestUser, createAdminUser };
