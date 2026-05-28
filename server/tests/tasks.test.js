const request = require('supertest');
const app = require('../server');
const { connectTestDB, clearTestDB, closeTestDB } = require('./helpers/db');
const { createTestUser } = require('./helpers/factory');

let token, userId;

beforeAll(async () => { await connectTestDB(); });
beforeEach(async () => {
  await clearTestDB();
  const result = await createTestUser();
  token  = result.token;
  userId = result.user._id;
});
afterAll(async () => { await closeTestDB(); });

// Helper — creates a task and returns it
const makeTask = (overrides = {}) =>
  request(app)
    .post('/api/tasks')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'Test Task', priority: 'medium', status: 'pending', ...overrides });

// ─── CREATE ────────────────────────────────────────────────────────────────────
describe('POST /api/tasks', () => {
  it('creates a task with required fields', async () => {
    const res = await makeTask().expect(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.task.title).toBe('Test Task');
    expect(res.body.data.task.userId).toBe(String(userId));
  });

  it('creates a task with all optional fields', async () => {
    const res = await makeTask({
      title: 'Full Task',
      description: 'Some desc',
      priority: 'high',
      status: 'in-progress',
      dueDate: '2099-12-31',
      tags: ['work', 'urgent']
    }).expect(201);

    expect(res.body.data.task.tags).toContain('work');
    expect(res.body.data.task.priority).toBe('high');
  });

  it('rejects empty title', async () => {
    const res = await makeTask({ title: '' }).expect(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects invalid priority', async () => {
    const res = await makeTask({ priority: 'urgent' }).expect(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects invalid status', async () => {
    const res = await makeTask({ status: 'done' }).expect(400);
    expect(res.body.success).toBe(false);
  });

  it('requires authentication', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: 'No Auth' })
      .expect(401);
    expect(res.body.success).toBe(false);
  });
});

// ─── READ ─────────────────────────────────────────────────────────────────────
describe('GET /api/tasks', () => {
  beforeEach(async () => {
    await makeTask({ title: 'Task A', priority: 'high',   status: 'pending'     });
    await makeTask({ title: 'Task B', priority: 'low',    status: 'completed'   });
    await makeTask({ title: 'Task C', priority: 'medium', status: 'in-progress' });
  });

  it('returns all tasks with pagination', async () => {
    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.data.tasks.length).toBe(3);
    expect(res.body.data.pagination).toHaveProperty('total', 3);
  });

  it('filters by status', async () => {
    const res = await request(app)
      .get('/api/tasks?status=completed')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.data.tasks.length).toBe(1);
    expect(res.body.data.tasks[0].status).toBe('completed');
  });

  it('filters by priority', async () => {
    const res = await request(app)
      .get('/api/tasks?priority=high')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.data.tasks.length).toBe(1);
    expect(res.body.data.tasks[0].priority).toBe('high');
  });

  it('respects pagination limit', async () => {
    const res = await request(app)
      .get('/api/tasks?limit=2&page=1')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.data.tasks.length).toBe(2);
    expect(res.body.data.pagination.pages).toBe(2);
  });

  it('does not return another user\'s tasks', async () => {
    const { token: otherToken } = await createTestUser({ email: 'other@example.com' });
    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(200);

    expect(res.body.data.tasks.length).toBe(0);
  });
});

describe('GET /api/tasks/:id', () => {
  it('returns a single task by id', async () => {
    const created = await makeTask({ title: 'Single Task' });
    const id = created.body.data.task._id;

    const res = await request(app)
      .get(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.data.task.title).toBe('Single Task');
  });

  it('returns 404 for non-existent task', async () => {
    const res = await request(app)
      .get('/api/tasks/64f000000000000000000001')
      .set('Authorization', `Bearer ${token}`)
      .expect(404);

    expect(res.body.success).toBe(false);
  });
});

// ─── UPDATE ────────────────────────────────────────────────────────────────────
describe('PUT /api/tasks/:id', () => {
  it('updates a task\'s fields', async () => {
    const created = await makeTask();
    const id = created.body.data.task._id;

    const res = await request(app)
      .put(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated Title', priority: 'high' })
      .expect(200);

    expect(res.body.data.task.title).toBe('Updated Title');
    expect(res.body.data.task.priority).toBe('high');
  });

  it('prevents updating another user\'s task', async () => {
    const created = await makeTask();
    const id = created.body.data.task._id;
    const { token: otherToken } = await createTestUser({ email: 'other2@example.com' });

    const res = await request(app)
      .put(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ title: 'Hacked' })
      .expect(404);

    expect(res.body.success).toBe(false);
  });
});

// ─── STATUS ────────────────────────────────────────────────────────────────────
describe('PATCH /api/tasks/:id/status', () => {
  it('updates task status', async () => {
    const created = await makeTask();
    const id = created.body.data.task._id;

    const res = await request(app)
      .patch(`/api/tasks/${id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'completed' })
      .expect(200);

    expect(res.body.data.task.status).toBe('completed');
  });

  it('rejects invalid status value', async () => {
    const created = await makeTask();
    const id = created.body.data.task._id;

    const res = await request(app)
      .patch(`/api/tasks/${id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'done' })
      .expect(400);

    expect(res.body.success).toBe(false);
  });
});

// ─── DELETE ────────────────────────────────────────────────────────────────────
describe('DELETE /api/tasks/:id', () => {
  it('deletes a task', async () => {
    const created = await makeTask();
    const id = created.body.data.task._id;

    await request(app)
      .delete(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    // Confirm gone
    await request(app)
      .get(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
  });

  it('prevents deleting another user\'s task', async () => {
    const created = await makeTask();
    const id = created.body.data.task._id;
    const { token: otherToken } = await createTestUser({ email: 'other3@example.com' });

    await request(app)
      .delete(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(404);
  });
});

// ─── BULK ─────────────────────────────────────────────────────────────────────
describe('POST /api/tasks/bulk', () => {
  it('bulk deletes tasks', async () => {
    const a = await makeTask({ title: 'Bulk A' });
    const b = await makeTask({ title: 'Bulk B' });
    const ids = [a.body.data.task._id, b.body.data.task._id];

    const res = await request(app)
      .post('/api/tasks/bulk')
      .set('Authorization', `Bearer ${token}`)
      .send({ action: 'delete', taskIds: ids })
      .expect(200);

    expect(res.body.success).toBe(true);

    const list = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);
    expect(list.body.data.tasks.length).toBe(0);
  });

  it('bulk updates status', async () => {
    const a = await makeTask({ title: 'Bulk C' });
    const b = await makeTask({ title: 'Bulk D' });
    const ids = [a.body.data.task._id, b.body.data.task._id];

    const res = await request(app)
      .post('/api/tasks/bulk')
      .set('Authorization', `Bearer ${token}`)
      .send({ action: 'status', taskIds: ids, status: 'completed' })
      .expect(200);

    expect(res.body.success).toBe(true);
  });

  it('rejects empty taskIds array', async () => {
    const res = await request(app)
      .post('/api/tasks/bulk')
      .set('Authorization', `Bearer ${token}`)
      .send({ action: 'delete', taskIds: [] })
      .expect(400);

    expect(res.body.success).toBe(false);
  });
});

// ─── ANALYTICS ────────────────────────────────────────────────────────────────
describe('GET /api/tasks/analytics', () => {
  it('returns analytics data', async () => {
    await makeTask({ status: 'completed' });
    await makeTask({ status: 'pending' });

    const res = await request(app)
      .get('/api/tasks/analytics')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.data).toHaveProperty('statusStats');
    expect(res.body.data).toHaveProperty('priorityStats');
    expect(res.body.data).toHaveProperty('weeklyData');
  });
});
