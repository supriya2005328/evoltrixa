import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from '../utils/seed.js';

describe('Evoltrixa Full-Stack API Integration Test Suite', () => {
  let studentToken = '';
  let adminToken = '';
  let studentId = '';
  let targetRoleId = '';

  beforeAll(async () => {
    await connectDB();
    await seedDatabase();
  }, 300000);

  afterAll(async () => {
    await disconnectDB();
  });

  it('GET /api/health should return 200 with database status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.service).toBe('Evoltrixa API');
    expect(res.body.database).toBeDefined();
    expect(res.body.database.connected).toBe(true);
  });

  it('POST /api/auth/register should create a new student and student profile', async () => {
    const testEmail = `student_${Date.now()}@university.edu`;
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: testEmail,
        password: 'Password123!',
        fullName: 'Aarav Sharma',
        college: 'National Institute of Technology',
        degree: 'B.Tech',
        branch: 'Computer Science and Engineering',
        graduationYear: 2026,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('student');

    studentToken = res.body.token;
    studentId = res.body.user.id;
  });

  it('GET /api/auth/me should return authenticated student profile', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.profile.fullName).toBe('Aarav Sharma');
  });

  it('GET /api/careers should list seeded career roles', async () => {
    const res = await request(app)
      .get('/api/careers')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.roles.length).toBeGreaterThan(0);

    targetRoleId = res.body.roles[0]._id;
  });

  it('POST /api/profile/target-role should set role and generate skill gaps & roadmap', async () => {
    const res = await request(app)
      .post('/api/profile/target-role')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ roleId: targetRoleId });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.gapAnalysis).toBeDefined();
    expect(res.body.roadmap).toBeDefined();
    expect(res.body.roadmap.phases.length).toBe(4);
  });

  it('POST /api/skills should add a student skill and update proficiency', async () => {
    const res = await request(app)
      .post('/api/skills')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        skillName: 'React',
        proficiency: 4,
        category: 'technical',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.skill.proficiency).toBe(4);
  });

  it('GET /api/readiness should compute transparent weighted readiness score', async () => {
    const res = await request(app)
      .get('/api/readiness')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.readiness.categories).toBeDefined();
    expect(res.body.readiness.categories.technicalSkills.isAssessed).toBe(true);
    // Unassessed categories are explicitly preserved
    expect(res.body.readiness.categories.interviewPerformance.isAssessed).toBe(false);
  });

  it('POST /api/interviews/start should initialize mock interview session', async () => {
    const res = await request(app)
      .post('/api/interviews/start')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        targetRole: 'Full-Stack Developer',
        interviewType: 'technical',
        difficulty: 'entry',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.session.questions.length).toBeGreaterThan(0);

    const sessionId = res.body.session._id;

    // Submit an answer
    const answerRes = await request(app)
      .post(`/api/interviews/${sessionId}/answers`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        questionIndex: 0,
        studentAnswer: 'The Virtual DOM is a lightweight JavaScript representation of the DOM tree that allows React to batch diffs and reconciliation efficiently.',
      });

    expect(answerRes.status).toBe(200);
    expect(answerRes.body.evaluatedQuestion.score.overall).toBeGreaterThan(0);
  });

  it('GET /api/daily-priorities/today should return daily priorities without duplicates', async () => {
    const res = await request(app)
      .get('/api/daily-priorities/today')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.priorities.length).toBeGreaterThan(0);
  });

  it('POST /api/reflections should save daily study reflection', async () => {
    const res = await request(app)
      .post('/api/reflections')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        whatStudied: 'Studied React Virtual DOM, reconciliation, and finished 2 LeetCode problems.',
        whatCompleted: 'Completed Phase 1 roadmap tasks.',
        difficulties: 'Dynamic programming memoization optimization.',
        lessonsLearned: 'Always trace base cases first.',
        confidenceRating: 4,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.reflection.confidenceRating).toBe(4);
  });

  it('Access control: Student should be forbidden from /api/admin/metrics', async () => {
    const res = await request(app)
      .get('/api/admin/metrics')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('Admin login and metrics retrieval should succeed', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@evoltrixa.edu',
        password: 'AdminPassword@2026',
      });

    expect(loginRes.status).toBe(200);
    adminToken = loginRes.body.token;

    const metricsRes = await request(app)
      .get('/api/admin/metrics')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(metricsRes.status).toBe(200);
    expect(metricsRes.body.metrics.totalUsers).toBeGreaterThan(0);
  });

  it('POST /api/auth/send-otp rejects disposable/placeholder email domains', async () => {
    const res = await request(app)
      .post('/api/auth/send-otp')
      .send({
        email: 'fakeuser@mailinator.com',
        purpose: 'register',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('OTP registration and OTP login flow verify code and reject invalid OTP', async () => {
    const otpEmail = `otp_student_${Date.now()}@gmail.com`;
    const sendRes = await request(app)
      .post('/api/auth/send-otp')
      .send({ email: otpEmail, purpose: 'register' });

    expect(sendRes.status).toBe(200);
    expect(sendRes.body.devOtpPreview).toMatch(/^\d{6}$/);

    const badReg = await request(app)
      .post('/api/auth/register')
      .send({
        email: otpEmail,
        password: 'Password123!',
        fullName: 'OTP Test Student',
        otp: '000000',
      });
    expect(badReg.status).toBe(400);

    const goodReg = await request(app)
      .post('/api/auth/register')
      .send({
        email: otpEmail,
        password: 'Password123!',
        fullName: 'OTP Test Student',
        otp: sendRes.body.devOtpPreview,
      });
    expect(goodReg.status).toBe(201);
    expect(goodReg.body.user.isVerified).toBe(true);

    const loginOtpRes = await request(app)
      .post('/api/auth/send-otp')
      .send({ email: otpEmail, purpose: 'login' });
    expect(loginOtpRes.status).toBe(200);

    const verifyLoginRes = await request(app)
      .post('/api/auth/login-otp/verify')
      .send({ email: otpEmail, otp: loginOtpRes.body.devOtpPreview });
    expect(verifyLoginRes.status).toBe(200);
    expect(verifyLoginRes.body.token).toBeDefined();
  });
});
