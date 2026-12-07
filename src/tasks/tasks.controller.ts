import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '../common/authenticated-user.js';
import { DevAuthGuard } from '../common/dev-auth.guard.js';
import {
  type CreateTaskDto,
  type ListTasksQueryDto,
  type UpdateTaskDto,
  createTaskSchema,
  listTasksQuerySchema,
  taskIdSchema,
  updateTaskSchema,
} from './dto/task.schemas.js';
import { TasksService } from './tasks.service.js';

@UseGuards(DevAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body({ schema: createTaskSchema }) dto: CreateTaskDto,
  ) {
    return this.tasksService.create(user, dto);
  }

  @Get()
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query({ schema: listTasksQuerySchema }) query: ListTasksQueryDto,
  ) {
    return this.tasksService.findAll(user, query);
  }

  @Get(':id')
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', { schema: taskIdSchema }) id: string,
  ) {
    return this.tasksService.findOne(user, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', { schema: taskIdSchema }) id: string,
    @Body({ schema: updateTaskSchema }) dto: UpdateTaskDto,
  ) {
    return this.tasksService.update(user, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', { schema: taskIdSchema }) id: string,
  ) {
    return this.tasksService.remove(user, id);
  }
}