import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Task } from './task.interface.js';

export interface TaskFilter {
  ownerId?: string;
  status?: Task['status'];
  priority?: Task['priority'];
  search?: string;
}

@Injectable()
export class TasksRepository {
  private readonly tasks = new Map<string, Task>();

  create(data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    const now = new Date().toISOString();
    const task: Task = {
      ...data,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.set(task.id, task);
    return Promise.resolve(task);
  }

  findById(id: string): Promise<Task | undefined> {
    return Promise.resolve(this.tasks.get(id));
  }

  findMany(
    filter: TaskFilter,
    page: number,
    limit: number,
  ): Promise<{ items: Task[]; total: number }> {
    const search = filter.search?.toLowerCase();
    const matches = [...this.tasks.values()]
      .filter((t) => !filter.ownerId || t.ownerId === filter.ownerId)
      .filter((t) => !filter.status || t.status === filter.status)
      .filter((t) => !filter.priority || t.priority === filter.priority)
      .filter(
        (t) =>
          !search ||
          t.title.toLowerCase().includes(search) ||
          t.description?.toLowerCase().includes(search),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const start = (page - 1) * limit;
    return Promise.resolve({
      items: matches.slice(start, start + limit),
      total: matches.length,
    });
  }

  update(
    id: string,
    changes: Partial<Omit<Task, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>>,
  ): Promise<Task | undefined> {
    const existing = this.tasks.get(id);
    if (!existing) return Promise.resolve(undefined);
    const updated: Task = {
      ...existing,
      ...changes,
      updatedAt: new Date().toISOString(),
    };
    this.tasks.set(id, updated);
    return Promise.resolve(updated);
  }

  delete(id: string): Promise<boolean> {
    return Promise.resolve(this.tasks.delete(id));
  }
}