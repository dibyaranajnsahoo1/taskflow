const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const mongoose = require('mongoose');

describe('generateToken utils', () => {
  const fakeId = new mongoose.Types.ObjectId();

  it('generates a non-empty access token string', () => {
    const token = generateAccessToken(fakeId);
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(20);
  });

  it('generates a non-empty refresh token string', () => {
    const token = generateRefreshToken(fakeId);
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(20);
  });

  it('access and refresh tokens are different', () => {
    const access  = generateAccessToken(fakeId);
    const refresh = generateRefreshToken(fakeId);
    expect(access).not.toBe(refresh);
  });
});

describe('Error handler middleware', () => {
  const { errorHandler } = require('../middleware/errorHandler');

  const mockReq = {};
  const mockNext = jest.fn();

  it('handles Mongoose CastError as 404', () => {
    const err = { name: 'CastError', message: 'bad id' };
    const res = {
      statusCode: 200,
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    errorHandler(err, mockReq, res, mockNext);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  it('handles Mongoose duplicate key error as 400', () => {
    const err = { code: 11000, keyValue: { email: 'test@test.com' } };
    const res = {
      statusCode: 200,
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    errorHandler(err, mockReq, res, mockNext);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: expect.stringContaining('Email')
    }));
  });

  it('handles JWT error as 401', () => {
    const err = { name: 'JsonWebTokenError', message: 'invalid token' };
    const res = {
      statusCode: 200,
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    errorHandler(err, mockReq, res, mockNext);
    expect(res.status).toHaveBeenCalledWith(401);
  });
});

describe('Admin middleware', () => {
  const { adminOnly } = require('../middleware/auth');

  it('calls next() for admin users', () => {
    const req = { user: { role: 'admin' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();
    adminOnly(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it('returns 403 for non-admin users', () => {
    const req = { user: { role: 'user' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();
    adminOnly(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
