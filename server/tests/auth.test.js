const request = require('supertest');
const app = require('../server');
const { connectTestDB, clearTestDB, closeTestDB } = require('./helpers/db');
const { createTestUser } = require('./helpers/factory');

beforeAll(async () => { await connectTestDB(); });
afterEach(async () => { await clearTestDB(); });
afterAll(async () => { await closeTestDB(); });

describe('POST /api/auth/register', () => {
  const validPayload = {
    name: 'Jane Doe',
    email: 'jane@example.com',
    password: 'secret123'
  };

  it('registers a new user and returns tokens', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(validPayload)
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data).toHaveProperty('refreshToken');
    expect(res.body.data.user.email).toBe(validPayload.email);
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  it('rejects duplicate email', async () => {
    await request(app).post('/api/auth/register').send(validPayload);
    const res = await request(app)
      .post('/api/auth/register')
      .send(validPayload)
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/already/i);
  });

  it('rejects missing name', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'x@x.com', password: 'secret123' })
      .expect(400);

    expect(res.body.success).toBe(false);
  });

  it('rejects password shorter than 6 chars', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane', email: 'jane@x.com', password: '123' })
      .expect(400);

    expect(res.body.success).toBe(false);
  });

  it('rejects invalid email format', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane', email: 'not-an-email', password: 'secret123' })
      .expect(400);

    expect(res.body.success).toBe(false);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'secret123'
    });
  });

  it('logs in with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'jane@example.com', password: 'secret123' })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data).toHaveProperty('refreshToken');
  });

  it('rejects wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'jane@example.com', password: 'wrongpassword' })
      .expect(401);

    expect(res.body.success).toBe(false);
  });

  it('rejects non-existent user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'secret123' })
      .expect(401);

    expect(res.body.success).toBe(false);
  });
});

describe('GET /api/auth/profile', () => {
  it('returns user profile for authenticated user', async () => {
    const { token } = await createTestUser();
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.user).toHaveProperty('name');
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  it('returns 401 without token', async () => {
    const res = await request(app)
      .get('/api/auth/profile')
      .expect(401);

    expect(res.body.success).toBe(false);
  });

  it('returns 401 with invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', 'Bearer invalidtoken')
      .expect(401);

    expect(res.body.success).toBe(false);
  });
});

describe('POST /api/auth/refresh', () => {
  it('returns new tokens given a valid refresh token', async () => {
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jane', email: 'jane@example.com', password: 'secret123' });

    const { refreshToken } = registerRes.body.data;

    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken })
      .expect(200);

    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data).toHaveProperty('refreshToken');
  });

  it('rejects missing refresh token', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({})
      .expect(401);

    expect(res.body.success).toBe(false);
  });

  it('rejects invalid refresh token', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: 'garbage' })
      .expect(401);

    expect(res.body.success).toBe(false);
  });
});
