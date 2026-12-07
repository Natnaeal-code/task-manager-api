import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { TasksRepository } from './tasks.repository.js';
import { TasksService } from './tasks.service.js';

const alice = { id: 'alice', role: 'user' as const };
const bob = { id: 'bob', role: 'user' as const };
const staff = { id: 'staff-1', role: 'staff' as const };

const base = { status: 'todo' as const, priority: 'medium' as const };
const query = (over: Record<string, unknown> = {}) =>
  ({ page: 1, limit: 10, ...over }) as any;

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(() => {
    service = new TasksService(new TasksRepository());
  });

  it('assigns the current user as owner', async () => {
    const task = await service.create(alice, { ...base, title: 'A' });
    expect(task.ownerId).toBe('alice');
    expect(task.createdAt).toBe(task.updatedAt);
  });

  describe('ownership', () => {
    it('lets users list only their own tasks', async () => {
      await service.create(alice, { ...base, title: 'mine' });
      await service.create(bob, { ...base, title: 'theirs' });
      const { data, meta } = await service.findAll(alice, query());
      expect(data.map((t) => t.title)).toEqual(['mine']);
      expect(meta.total).toBe(1);
    });

    it("hides other users' tasks as 404 for read, update and delete", async () => {
      const t = await service.create(bob, { ...base, title: 'theirs' });
      await expect(service.findOne(alice, t.id)).rejects.toThrow(
        NotFoundException,
      );
      await expect(
        service.update(alice, t.id, { title: 'x' }),
      ).rejects.toThrow(NotFoundException);
      await expect(service.remove(alice, t.id)).rejects.toThrow(
        NotFoundException,
      );
      expect((await service.findOne(bob, t.id)).title).toBe('theirs');
    });

    it('forbids users from filtering by another owner', async () => {
      await expect(
        service.findAll(alice, query({ ownerId: 'bob' })),
      ).rejects.toThrow(ForbiddenException);
      await expect(
        service.findAll(alice, query({ ownerId: 'alice' })),
      ).resolves.toBeDefined();
    });
  });

  describe('staff access', () => {
    it("sees, edits and deletes everyone's tasks", async () => {
      const a = await service.create(alice, { ...base, title: 'a' });
      await service.create(bob, { ...base, title: 'b' });
      expect((await service.findAll(staff, query())).meta.total).toBe(2);
      const updated = await service.update(staff, a.id, { status: 'done' });
      expect(updated.status).toBe('done');
      expect(updated.ownerId).toBe('alice'); // ownership is not transferred
      await service.remove(staff, a.id);
      await expect(service.findOne(alice, a.id)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('can narrow by ownerId', async () => {
      await service.create(alice, { ...base, title: 'a' });
      await service.create(bob, { ...base, title: 'b' });
      const { data } = await service.findAll(staff, query({ ownerId: 'bob' }));
      expect(data.map((t) => t.title)).toEqual(['b']);
    });
  });

  describe('filtering and pagination', () => {
    beforeEach(async () => {
      await service.create(alice, {
        ...base,
        title: 'Write report',
        priority: 'high',
      });
      await service.create(alice, { ...base, title: 'Buy milk', status: 'done' });
      await service.create(alice, {
        ...base,
        title: 'Plan trip',
        description: 'REPORT to boss',
      });
    });

    it('filters by status, priority and search (title or description)', async () => {
      expect(
        (await service.findAll(alice, query({ status: 'done' }))).data,
      ).toHaveLength(1);
      expect(
        (await service.findAll(alice, query({ priority: 'high' }))).data,
      ).toHaveLength(1);
      expect(
        (await service.findAll(alice, query({ search: 'report' }))).data,
      ).toHaveLength(2);
    });

    it('paginates newest-first with correct metadata', async () => {
      const p1 = await service.findAll(alice, query({ limit: 2 }));
      const p2 = await service.findAll(alice, query({ limit: 2, page: 2 }));
      expect(p1.data).toHaveLength(2);
      expect(p2.data).toHaveLength(1);
      expect(p1.meta).toEqual({ page: 1, limit: 2, total: 3, totalPages: 2 });
      const ids = [...p1.data, ...p2.data].map((t) => t.id);
      expect(new Set(ids).size).toBe(3);
    });

    it('returns an empty page past the end', async () => {
      const r = await service.findAll(alice, query({ page: 9 }));
      expect(r.data).toEqual([]);
      expect(r.meta.total).toBe(3);
    });
  });

  it('update touches only given fields and bumps updatedAt', async () => {
    const t = await service.create(alice, {
      ...base,
      title: 'A',
      description: 'd',
    });
    await new Promise((r) => setTimeout(r, 5));
    const u = await service.update(alice, t.id, { title: 'B' });
    expect(u).toMatchObject({
      title: 'B',
      description: 'd',
      createdAt: t.createdAt,
    });
    expect(u.updatedAt > t.updatedAt).toBe(true);
  });
});