
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';

import type { Task } from './task.interface.js';
import type { CreateTaskDto } from './dto/create-task.dto.js';
import type { UpdateTaskDto } from './dto/update-task.dto.js';

type UserRole = 'user' | 'staff';

@Injectable()
export class TasksService {
  // Temporary in-memory storage
  private tasks: Task[] = [];

  // CREATE: Create a task for the authenticated user
  create(dto: CreateTaskDto, ownerId: string): Task {
    const now = new Date();

    const task: Task = {
      id: randomUUID(),
      title: dto.title,
      description: dto.description,
      ownerId,
      createdAt: now,
      updatedAt: now,
    };

    this.tasks.push(task);

    return { ...task };
  }

  // READ: Get tasks with filtering and pagination
  findAll(
    userId: string,
    role: UserRole,
    page = 1,
    limit = 10,
    search?: string,
  ) {
    // Staff can list all tasks; ordinary users see only their own
    let results =
      role === 'staff'
        ? [...this.tasks]
        : this.tasks.filter((task) => task.ownerId === userId);

    // Optional search by title or description
    if (search) {
      const keyword = search.toLowerCase();

      results = results.filter(
        (task) =>
          task.title.toLowerCase().includes(keyword) ||
          task.description?.toLowerCase().includes(keyword),
      );
    }

    // Keep pagination values within safe limits
    const currentPage = Math.max(1, Math.floor(page));
    const pageSize = Math.min(100, Math.max(1, Math.floor(limit)));

    const total = results.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIndex = (currentPage - 1) * pageSize;

    const data = results
      .slice(startIndex, startIndex + pageSize)
      .map((task) => ({ ...task }));

    return {
      data,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages,
      },
    };
  }

  // READ: Only the task owner can view an individual task
  findOne(id: string, userId: string): Task {
    const task = this.tasks.find((item) => item.id === id);

    if (!task || task.ownerId !== userId) {
      throw new NotFoundException('Task not found');
    }

    return { ...task };
  }

  // UPDATE: Only the task owner can update it
  update(
    id: string,
    dto: UpdateTaskDto,
    userId: string,
  ): Task {
    const task = this.tasks.find((item) => item.id === id);

    if (!task || task.ownerId !== userId) {
      throw new NotFoundException('Task not found');
    }

    Object.assign(task, dto);
    task.updatedAt = new Date();

    return { ...task };
  }

  // DELETE: Only the task owner can delete it
  remove(id: string, userId: string) {
    const index = this.tasks.findIndex(
      (item) => item.id === id && item.ownerId === userId,
    );

    if (index === -1) {
      throw new NotFoundException('Task not found');
    }

    this.tasks.splice(index, 1);

    return {
      message: 'Task deleted successfully',
    };
  }
}
