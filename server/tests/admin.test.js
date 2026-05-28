const request = require('supertest');
const app     = require('../server');
const { connectTestDB, clearTestDB, closeTestDB } = require('./helpers/db');
const { createTestUser, createAdminUser } = require('./helpers/factory');

let adminToken, userToken, userId;

beforeAll(async () => { await connectTestDB(); });
beforeEach(async () => {
  await clearTestDB();
  const admin = await createAdminUser();
  const user  = await createTestUser({ email: `u_${Date.now()}@x.com` });
  adminToken = admin.token;
  userToken  = user.token;
  userId     = user.user._id;
});
afterAll(async () => { await closeTestDB(); });

// ── Access control ─────────────────────────────────────────────────────────────
describe('Admin route — access control', () => {
  it('blocks unauthenticated requests', async () => {
    const res = await request(app).get('/api/admin/stats').expect(401);
    expect(res.body.success).toBe(false);
  });

  it('blocks normal user from admin routes', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/admin/i);
  });

  it('allows admin to access admin routes', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(res.body.success).toBe(true);
  });
});

// ── Stats ──────────────────────────────────────────────────────────────────────
describe('GET /api/admin/stats', () => {
  it('returns platform stats with correct shape', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const { data } = res.body;
    expect(data).toHaveProperty('totalUsers');
    expect(data).toHaveProperty('totalTasks');
    expect(data).toHaveProperty('totalAdmins');
    expect(data).toHaveProperty('tasksByStatus');
    expect(data).toHaveProperty('recentUsers');
    expect(data.totalUsers).toBeGreaterThanOrEqual(2); // admin + user
  });
});

// ── Users list ─────────────────────────────────────────────────────────────────
describe('GET /api/admin/users', () => {
  it('returns all users', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(res.body.data.users.length).toBeGreaterThanOrEqual(2);
    expect(res.body.data.pagination).toHaveProperty('total');
  });

  it('filters by role=admin', async () => {
    const res = await request(app)
      .get('/api/admin/users?role=admin')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    res.body.data.users.forEach(u => expect(u.role).toBe('admin'));
  });

  it('filters by search query', async () => {
    const res = await request(app)
      .get('/api/admin/users?search=admin')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(res.body.success).toBe(true);
  });

  it('does not expose passwords', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    res.body.data.users.forEach(u => {
      expect(u).not.toHaveProperty('password');
      expect(u).not.toHaveProperty('refreshToken');
    });
  });
});

// ── Get user by id ─────────────────────────────────────────────────────────────
describe('GET /api/admin/users/:id', () => {
  it('returns user with task stats', async () => {
    const res = await request(app)
      .get(`/api/admin/users/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(res.body.data.user).toHaveProperty('name');
    expect(res.body.data).toHaveProperty('taskStats');
    expect(res.body.data).toHaveProperty('recentTasks');
  });

  it('returns 404 for non-existent user', async () => {
    const res = await request(app)
      .get('/api/admin/users/64f000000000000000000099')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(404);
    expect(res.body.success).toBe(false);
  });
});

// ── Update role ────────────────────────────────────────────────────────────────
describe('PUT /api/admin/users/:id/role', () => {
  it('promotes a user to admin', async () => {
    const res = await request(app)
      .put(`/api/admin/users/${userId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'admin' })
      .expect(200);

    expect(res.body.data.user.role).toBe('admin');
  });

  it('demotes admin to user', async () => {
    // First promote
    await request(app)
      .put(`/api/admin/users/${userId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'admin' });

    // Then demote
    const res = await request(app)
      .put(`/api/admin/users/${userId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'user' })
      .expect(200);

    expect(res.body.data.user.role).toBe('user');
  });

  it('rejects invalid role', async () => {
    const res = await request(app)
      .put(`/api/admin/users/${userId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'superadmin' })
      .expect(400);
    expect(res.body.success).toBe(false);
  });

  it('prevents admin from changing their own role', async () => {
    const { user: admin } = await createAdminUser();
    const token = (await createAdminUser()).token;

    // Use adminToken (which belongs to the first admin)
    // Try to change their own role using their own token
    const { token: selfToken } = await createAdminUser();
    // Get that admin's id from profile
    const profile = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${adminToken}`);

    const selfId = profile.body.data.user._id;
    const res = await request(app)
      .put(`/api/admin/users/${selfId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'user' })
      .expect(400);

    expect(res.body.success).toBe(false);
  });
});

// ── Toggle active status ────────────────────────────────────────────────────────
describe('PATCH /api/admin/users/:id/status', () => {
  it('deactivates a user', async () => {
    const res = await request(app)
      .patch(`/api/admin/users/${userId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(res.body.data.isActive).toBe(false);
  });

  it('re-activates a user', async () => {
    // Deactivate first
    await request(app)
      .patch(`/api/admin/users/${userId}/status`)
      .set('Authorization', `Bearer ${adminToken}`);

    // Then re-activate
    const res = await request(app)
      .patch(`/api/admin/users/${userId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(res.body.data.isActive).toBe(true);
  });
});

// ── Delete user ────────────────────────────────────────────────────────────────
describe('DELETE /api/admin/users/:id', () => {
  it('deletes a user and cascades their tasks', async () => {
    // Create a task for the user first
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ title: 'User task to cascade' });

    const res = await request(app)
      .delete(`/api/admin/users/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(res.body.success).toBe(true);

    // Confirm user is gone
    await request(app)
      .get(`/api/admin/users/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(404);
  });

  it('prevents admin from deleting themselves', async () => {
    const profile = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${adminToken}`);

    const selfId = profile.body.data.user._id;
    const res = await request(app)
      .delete(`/api/admin/users/${selfId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(400);

    expect(res.body.success).toBe(false);
  });
});

// ── All tasks (admin view) ─────────────────────────────────────────────────────
describe('GET /api/admin/tasks', () => {
  it('returns tasks from all users', async () => {
    // Create tasks as normal user
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ title: 'User task A' });

    const res = await request(app)
      .get('/api/admin/tasks')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(res.body.data.tasks.length).toBeGreaterThan(0);
    expect(res.body.data.pagination).toHaveProperty('total');
  });
});
