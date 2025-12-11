/// <reference types="vitest" />
// Tests for dueDate support in issue API
import request from 'supertest';
import app from '../src/index.js';
import prisma from '../src/prisma.js';

// Helper to create a test user and get JWT (mock or use real auth if available)
async function getTestToken() {
  // Register a new user and log in to get a valid JWT
  const unique = Date.now() + Math.random().toString(36).slice(2);
  const email = `testuser_${unique}@example.com`;
  const password = 'testpass123';
  const name = 'Test User';

  // Register
  await request(app)
    .post('/api/auth/register')
    .send({ name, email, password });

  // Login
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email, password });

  if (loginRes.statusCode !== 200 || !loginRes.body.token) {
    throw new Error('Failed to register/login test user');
  }
  return loginRes.body.token;
}

describe('Issue API dueDate support', () => {
  let token;
  beforeAll(async () => {
    token = await getTestToken();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create an issue with a dueDate', async () => {
    const res = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Test issue with due date',
        description: 'desc',
        category: 'General',
        urgency: 'Low',
        dueDate: '2025-12-31',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.dueDate).toContain('2025-12-31');
  });

  it('should create an issue without a dueDate', async () => {
    const res = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Test issue no due date',
        description: 'desc',
        category: 'General',
        urgency: 'Low',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.dueDate).toBeNull();
  });

  it('should update an issue to add a dueDate', async () => {
    // Create issue first
    const createRes = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Update due date',
        description: 'desc',
        category: 'General',
        urgency: 'Low',
      });
    const issueId = createRes.body.id;
    const updateRes = await request(app)
      .put(`/api/issues/${issueId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ dueDate: '2026-01-01' });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.dueDate).toContain('2026-01-01');
  });
});
