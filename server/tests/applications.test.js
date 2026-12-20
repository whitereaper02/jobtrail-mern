import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Application } from '../src/models/Application.js';

let mongod;
let app;

before(async () => {
  process.env.NODE_ENV = 'test';
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  app = createApp();
});

beforeEach(async () => {
  await Application.deleteMany({});
});

after(async () => {
  await mongoose.connection.close();
  if (mongod) {
    await mongod.stop();
  }
});

describe('JobTrail API Integration Tests', () => {
  it('GET /api/health reports connected database', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, 'connected');
  });

  it('POST /api/applications creates record with initial timeline entry', async () => {
    const res = await request(app).post('/api/applications').send({
      company: 'Stripe',
      role: 'Full-Stack Engineer',
      location: 'Remote',
      workMode: 'Remote',
      status: 'Applied',
      priority: 'High',
      salaryMin: 120,
      salaryMax: 150,
      jobUrl: 'https://stripe.com/jobs',
    });

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.company, 'Stripe');
    assert.equal(res.body.data.timeline.length, 1);
    assert.equal(res.body.data.timeline[0].type, 'StatusChange');
  });

  it('POST /api/applications returns 400 with field errors on invalid input', async () => {
    const res = await request(app).post('/api/applications').send({
      company: '',
      role: '',
      salaryMin: 100,
      salaryMax: 80,
      jobUrl: 'ftp://invalid.example.com',
    });

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
    const fields = res.body.errors.map((e) => e.field);
    assert.ok(fields.includes('company'));
    assert.ok(fields.includes('role'));
    assert.ok(fields.includes('salaryMax'));
    assert.ok(fields.includes('jobUrl'));
  });

  it('GET /api/applications supports search, filters, and overdue queries', async () => {
    const yesterday = new Date(Date.now() - 86_400_000).toISOString();
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString();

    await Application.create([
      {
        company: 'Linear',
        role: 'Product Engineer',
        workMode: 'Remote',
        status: 'Screening',
        priority: 'High',
        followUpDate: yesterday,
      },
      {
        company: 'Acme Corp',
        role: 'Backend Developer',
        workMode: 'Onsite',
        status: 'Applied',
        priority: 'Low',
        followUpDate: tomorrow,
      },
    ]);

    const searchRes = await request(app).get('/api/applications?q=linear');
    assert.equal(searchRes.statusCode, 200);
    assert.equal(searchRes.body.data.length, 1);
    assert.equal(searchRes.body.data[0].company, 'Linear');

    const overdueRes = await request(app).get('/api/applications?overdue=true');
    assert.equal(overdueRes.statusCode, 200);
    assert.equal(overdueRes.body.data.length, 1);
    assert.equal(overdueRes.body.data[0].company, 'Linear');
  });

  it('GET /api/applications/stats aggregates pipeline metrics accurately', async () => {
    await Application.create([
      { company: 'A', role: 'SWE', status: 'Interview', workMode: 'Remote' },
      { company: 'B', role: 'SWE', status: 'Offer', workMode: 'Hybrid' },
      { company: 'C', role: 'SWE', status: 'Applied', workMode: 'Remote' },
      { company: 'D', role: 'SWE', status: 'Rejected', workMode: 'Onsite' },
    ]);

    const res = await request(app).get('/api/applications/stats');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.total, 4);
    assert.equal(res.body.data.activePipeline, 2);
    assert.equal(res.body.data.interviewCount, 1);
    assert.equal(res.body.data.offerCount, 1);
    assert.equal(res.body.data.interviewRate, 50);
    assert.equal(res.body.data.byWorkMode.Remote, 2);
  });

  it('validates ObjectId and handles missing documents with 400 / 404', async () => {
    const badIdRes = await request(app).get('/api/applications/not-an-id');
    assert.equal(badIdRes.statusCode, 400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await request(app).get(`/api/applications/${missingId}`);
    assert.equal(notFoundRes.statusCode, 404);
  });

  it('PATCH /api/applications/:id/status transitions stage and records timeline event', async () => {
    const created = await Application.create({
      company: 'Vercel',
      role: 'Solutions Engineer',
      status: 'Applied',
    });

    const patchRes = await request(app)
      .patch(`/api/applications/${created._id}/status`)
      .send({ status: 'Interview' });

    assert.equal(patchRes.statusCode, 200);
    assert.equal(patchRes.body.data.status, 'Interview');
    assert.equal(patchRes.body.data.timeline[0].type, 'StatusChange');
    assert.match(patchRes.body.data.timeline[0].summary, /Applied.*Interview/);

    const invalidPatch = await request(app)
      .patch(`/api/applications/${created._id}/status`)
      .send({ status: 'UnknownStage' });
    assert.equal(invalidPatch.statusCode, 400);
  });

  it('POST /api/applications/:id/timeline appends activity and DELETE removes application', async () => {
    const created = await Application.create({
      company: 'Atlassian',
      role: 'Frontend Engineer',
      status: 'Screening',
    });

    const timelineRes = await request(app)
      .post(`/api/applications/${created._id}/timeline`)
      .send({ type: 'Interview', summary: 'Completed 45-min architecture interview.' });

    assert.equal(timelineRes.statusCode, 201);
    assert.equal(timelineRes.body.data.timeline[0].type, 'Interview');

    const delRes = await request(app).delete(`/api/applications/${created._id}`);
    assert.equal(delRes.statusCode, 200);

    const afterDelete = await request(app).get(`/api/applications/${created._id}`);
    assert.equal(afterDelete.statusCode, 404);
  });
});
