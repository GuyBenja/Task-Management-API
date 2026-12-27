// E2E tests for auth flows (register + login)
const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const app = require('../src/app');

describe('Auth API', () => {
  const user = { username: 'alice', password: 'S3cr3t!23' };

  test('Public registration creates a regular user without returning the password', async () => {
    const res = await request(app).post('/auth/register').send(user);
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ username: user.username, role: 'user' });
    const saved = await User.findOne({ username: user.username });
    expect(saved.password).not.toBe(user.password);
  });

  test('Public registration rejects privileged roles and creates no account', async () => {
    const res = await request(app).post('/auth/register').send({ ...user, role: 'admin' });
    expect(res.status).toBe(400);
    expect(await User.findOne({ username: user.username })).toBeNull();
  });

  test('Older clients may explicitly register with role user', async () => {
    const res = await request(app).post('/auth/register').send({ ...user, role: 'user' });
    expect(res.status).toBe(201);
    expect(res.body.data.role).toBe('user');
  });

  test('Registration and login reject non-string credentials', async () => {
    const credentials = { username: { $ne: null }, password: user.password };
    const registration = await request(app).post('/auth/register').send(credentials);
    const login = await request(app).post('/auth/login').send(credentials);
    expect(registration.status).toBe(400);
    expect(login.status).toBe(400);
  });

  test('Login returns a user JWT and protects the development cookie', async () => {
    await request(app).post('/auth/register').send(user);
    const res = await request(app).post('/auth/login').send(user);
    expect(res.status).toBe(200);
    expect(typeof res.body.data.token).toBe('string');
    expect(jwt.verify(res.body.data.token, process.env.JWT_SECRET).role).toBe('user');
    const cookie = res.headers['set-cookie'].find(c => c.startsWith('token='));
    expect(cookie).toMatch(/; HttpOnly/i);
    expect(cookie).toMatch(/; SameSite=Lax/i);
    expect(cookie).toMatch(/; Max-Age=3600/i);
    expect(cookie).not.toMatch(/; Secure/i);
  });

  test('Production cookie requires HTTPS', async () => {
    await request(app).post('/auth/register').send(user);
    const previous = process.env.NODE_ENV;
    try {
      process.env.NODE_ENV = 'production';
      const res = await request(app).post('/auth/login').send(user);
      expect(res.status).toBe(200);
      expect(res.headers['set-cookie'][0]).toMatch(/; Secure/i);
    } finally {
      process.env.NODE_ENV = previous;
    }
  });
});
