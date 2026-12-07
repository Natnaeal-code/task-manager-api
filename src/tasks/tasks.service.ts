import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../common/authenticated-user.js';
import type {
  CreateTaskDto,
  ListTasksQueryDto,
  Paginated,
  UpdateTaskDto,
} from './dto/task.schemas.js';
import type { Task } from './task.interface.js';
import { TasksRepository } from './tasks.repository.js';

@Injectable()
export class TasksService {
  constructor(private readonly tasks: TasksRepository) {}

  create(user: AuthenticatedUser, dto: CreateTaskDto): Promise<Task> {
    return this.tasks.create({ ...dto, ownerId: user.id });
  }

  async findAll(
    user: AuthenticatedUser,
    query: ListTasksQueryDto,
  ): Promise<Paginated<Task>> {
    const { page, limit, ownerId, ...filters } = query;

    if (user.role !== 'staff' && ownerId && ownerId !== user.id) {
      throw new ForbiddenException('You can only list your own tasks');
    }

    const { items, total } = await this.tasks.findMany(
      {
        ...filters,
        ownerId: user.role === 'staff' ? ownerId : user.id,
      },
      page,
      limit,
    );

    return {
      data: items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  findOne(user: AuthenticatedUser, id: string): Promise<Task> {
    return this.getAccessibleTask(user, id);
  }

  async update(
    user: AuthenticatedUser,
    id: string,
    dto: UpdateTaskDto,
  ): Promise<Task> {
    await this.getAccessibleTask(user, id);
    return (await this.tasks.update(id, dto))!;
  }

  async remove(user: AuthenticatedUser, id: string): Promise<void> {
    await this.getAccessibleTask(user, id);
    await this.tasks.delete(id);
  }
  private async getAccessibleTask(
    user: AuthenticatedUser,
    id: string,
  ): Promise<Task> {
    const task = await this.tasks.findById(id);
    if (!task || (user.role !== 'staff' && task.ownerId !== user.id)) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    return task;
  }
}