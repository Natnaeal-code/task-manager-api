import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

const as = (id: string, role: 'user' | 'staff' = 'user') => ({
  'x-user-id': id,
  'x-user-role': role,
});

describe('Tasks (e2e)', () => {
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(() => app.close());

  it('rejects unauthenticated requests', async () => {
    await http().get('/tasks').expect(401);
    await http()
      .get('/tasks')
      .set({ 'x-user-id': 'a', 'x-user-role': 'admin' })
      .expect(401);
  });

  it('full CRUD lifecycle for an owner', async () => {
    const created = await http()
      .post('/tasks')
      .set(as('alice'))
      .send({ title: '  Ship it ' })
      .expect(201);
    expect(created.body).toMatchObject({
      title: 'Ship it',
      status: 'todo',
      priority: 'medium',
      ownerId: 'alice',
    });
    const id = created.body.id;

    await http().get(`/tasks/${id}`).set(as('alice')).expect(200);
    const patched = await http()
      .patch(`/tasks/${id}`)
      .set(as('alice'))
      .send({ status: 'done' })
      .expect(200);
    expect(patched.body.status).toBe('done');
    await http().delete(`/tasks/${id}`).set(as('alice')).expect(204);
    await http().get(`/tasks/${id}`).set(as('alice')).expect(404);
  });

  it('validates bodies, queries and ids with 400', async () => {
    const h = as('alice');
    await http().post('/tasks').set(h).send({}).expect(400);
    await http()
      .post('/tasks')
      .set(h)
      .send({ title: 'x', status: 'nope' })
      .expect(400);
    await http()
      .post('/tasks')
      .set(h)
      .send({ title: 'x', dueDate: 'tomorrow' })
      .expect(400);
    await http().get('/tasks?page=0').set(h).expect(400);
    await http().get('/tasks?limit=1000').set(h).expect(400);
    await http().get('/tasks/not-a-uuid').set(h).expect(400);
    const { body } = await http()
      .post('/tasks')
      .set(h)
      .send({ title: 'x' })
      .expect(201);
    await http().patch(`/tasks/${body.id}`).set(h).send({}).expect(400);
  });

  it('does not let a client set ownerId', async () => {
    const { body } = await http()
      .post('/tasks')
      .set(as('alice'))
      .send({ title: 'x', ownerId: 'bob' })
      .expect(201);
    expect(body.ownerId).toBe('alice');
  });

  it('enforces ownership and staff access over HTTP', async () => {
    const { body } = await http()
      .post('/tasks')
      .set(as('alice'))
      .send({ title: 'private' })
      .expect(201);

    await http().get(`/tasks/${body.id}`).set(as('bob')).expect(404);
    await http()
      .patch(`/tasks/${body.id}`)
      .set(as('bob'))
      .send({ title: 'hax' })
      .expect(404);
    await http().delete(`/tasks/${body.id}`).set(as('bob')).expect(404);
    await http().get('/tasks?ownerId=alice').set(as('bob')).expect(403);
    expect(
      (await http().get('/tasks').set(as('bob')).expect(200)).body.meta.total,
    ).toBe(0);

    expect(
      (await http().get('/tasks').set(as('s1', 'staff')).expect(200)).body.meta
        .total,
    ).toBe(1);
    await http()
      .patch(`/tasks/${body.id}`)
      .set(as('s1', 'staff'))
      .send({ priority: 'high' })
      .expect(200);
    await http().delete(`/tasks/${body.id}`).set(as('s1', 'staff')).expect(204);
  });

  it('filters and paginates via query string', async () => {
    const h = as('alice');
    for (let i = 1; i <= 5; i++) {
      await http()
        .post('/tasks')
        .set(h)
        .send({ title: `task ${i}`, priority: i % 2 ? 'high' : 'low' })
        .expect(201);
    }
    const res = await http()
      .get('/tasks?priority=high&limit=2&page=2')
      .set(h)
      .expect(200);
    expect(res.body.meta).toEqual({
      page: 2,
      limit: 2,
      total: 3,
      totalPages: 2,
    });
    expect(res.body.data).toHaveLength(1);
    expect(
      (await http().get('/tasks?search=TASK 3').set(h).expect(200)).body.data,
    ).toHaveLength(1);
  });
});