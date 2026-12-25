
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { TasksService } from './tasks.service.js';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TasksService],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  // CREATE
  it('should create a task for the authenticated user', () => {
    const task = service.create(
      {
        title: 'Complete assignment',
        description: 'Finish the backend project',
      },
      'user-1',
    );

    expect(task).toBeDefined();
    expect(task.title).toBe('Complete assignment');
    expect(task.ownerId).toBe('user-1');
    expect(task.id).toBeDefined();
  });

  // READ
  it('should return only the authenticated user tasks', () => {
    service.create({ title: 'User One Task' }, 'user-1');
    service.create({ title: 'User Two Task' }, 'user-2');

    const result = service.findAll('user-1', 'user');

    expect(result.data).toHaveLength(1);
    expect(result.data[0].title).toBe('User One Task');
  });

  it('should allow staff to see all tasks', () => {
    service.create({ title: 'User One Task' }, 'user-1');
    service.create({ title: 'User Two Task' }, 'user-2');

    const result = service.findAll('staff-1', 'staff');

    expect(result.data).toHaveLength(2);
  });

  it('should find a task by ID', () => {
    const task = service.create(
      { title: 'Find this task' },
      'user-1',
    );

    const result = service.findOne(task.id, 'user-1');

    expect(result.id).toBe(task.id);
  });

  it('should prevent users from accessing another users task', () => {
    const task = service.create(
      { title: 'Private task' },
      'user-1',
    );

    expect(() =>
      service.findOne(task.id, 'user-2'),
    ).toThrow(NotFoundException);
  });

  // UPDATE
  it('should update an existing task', () => {
    const task = service.create(
      { title: 'Old title' },
      'user-1',
    );

    const updatedTask = service.update(
      task.id,
      { title: 'New title' },
      'user-1',
    );

    expect(updatedTask.title).toBe('New title');
  });

  it('should prevent users from updating another users task', () => {
    const task = service.create(
      { title: 'Private task' },
      'user-1',
    );

    expect(() =>
      service.update(
        task.id,
        { title: 'Changed title' },
        'user-2',
      ),
    ).toThrow(NotFoundException);
  });

  // DELETE
  it('should delete an existing task', () => {
    const task = service.create(
      { title: 'Task to delete' },
      'user-1',
    );

    const result = service.remove(task.id, 'user-1');

    expect(result.message).toBe('Task deleted successfully');

    expect(() =>
      service.findOne(task.id, 'user-1'),
    ).toThrow(NotFoundException);
  });

  it('should prevent users from deleting another users task', () => {
    const task = service.create(
      { title: 'Private task' },
      'user-1',
    );

    expect(() =>
      service.remove(task.id, 'user-2'),
    ).toThrow(NotFoundException);
  });

  // FILTERING
  it('should filter tasks by search keyword', () => {
    service.create({ title: 'Private assignment' }, 'user-1');
    service.create({ title: 'Shopping list' }, 'user-1');

    const result = service.findAll(
      'user-1',
      'user',
      1,
      10,
      'Private',
    );

    expect(result.data).toHaveLength(1);
    expect(result.data[0].title).toBe('Private assignment');
  });

  // PAGINATION
  it('should paginate task results correctly', () => {
    service.create({ title: 'Task One' }, 'user-1');
    service.create({ title: 'Task Two' }, 'user-1');
    service.create({ title: 'Task Three' }, 'user-1');

    const result = service.findAll('user-1', 'user', 1, 2);

    expect(result.data).toHaveLength(2);
    expect(result.pagination.total).toBe(3);
    expect(result.pagination.page).toBe(1);
    expect(result.pagination.limit).toBe(2);
    expect(result.pagination.totalPages).toBe(2);
  });
});
