
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import { TasksService } from './tasks.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    role: 'user' | 'staff';
  };
}

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  // CREATE: Create a task for the logged-in user
  @Post()
  create(
    @Body() dto: CreateTaskDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.tasksService.create(dto, request.user.id);
  }

  // READ: Get the logged-in user's tasks
  @Get('mine')
  findMine(
    @Req() request: AuthenticatedRequest,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('search') search?: string,
  ) {
    return this.tasksService.findAll(
      request.user.id,
      'user',
      Number(page),
      Number(limit),
      search,
    );
  }

  // READ: Staff can view all users' tasks
  @Get('all')
  @UseGuards(RolesGuard)
  @Roles('staff')
  findAll(
    @Req() request: AuthenticatedRequest,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('search') search?: string,
  ) {
    return this.tasksService.findAll(
      request.user.id,
      request.user.role,
      Number(page),
      Number(limit),
      search,
    );
  }

  // READ: Only the owner can view an individual task
  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.tasksService.findOne(id, request.user.id);
  }

  // UPDATE: Only the owner can update a task
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.tasksService.update(
      id,
      dto,
      request.user.id,
    );
  }

  // DELETE: Only the owner can delete a task
  @Delete(':id')
  remove(@Param('id') id: string, @Req() request: AuthenticatedRequest) {
    return this.tasksService.remove(id, request.user.id);
  }
}
