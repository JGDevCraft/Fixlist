/// <reference types="vitest" />
import request from 'supertest';
import app from '../src/index.js';
import fs from 'fs';
import path from 'path';

// Helper to create a test user and get JWT
async function getTestToken() {
  const unique = Date.now() + Math.random().toString(36).slice(2);
  const email = `testuser_${unique}@example.com`;
  const password = 'testpass123';
  const name = 'Test User';
  await request(app)
    .post('/api/auth/register')
    .send({ name, email, password });
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email, password });
  if (loginRes.statusCode !== 200 || !loginRes.body.token) {
    throw new Error('Failed to register/login test user');
  }
  return loginRes.body.token;
}

describe('Issue API photo upload', () => {
  let token;
  beforeAll(async () => {
    token = await getTestToken();
  });

  it('should upload a photo and return a file path', async () => {
    // Create a dummy file
    const dummyPath = path.resolve('src/uploads/dummy.txt');
    fs.writeFileSync(dummyPath, 'test file');
    const res = await request(app)
      .post('/api/issues/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('photo', dummyPath);
    expect(res.statusCode).toBe(201);
    expect(res.body.filePath).toMatch(/\/api\/issues\/uploads\//);
    // Clean up
    fs.unlinkSync(dummyPath);
  });

  it('should return 400 if no file uploaded', async () => {
    const res = await request(app)
      .post('/api/issues/upload')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('No file uploaded');
  });
});
