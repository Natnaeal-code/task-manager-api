
import { Module } from '@nestjs/common';

import { TasksService } from './tasks.service.js';
import { TasksController } from './tasks.controller.js';
import { JwtSecurityModule } from '../auth/jwt-security/jwt-security.module.js';

@Module({
  imports: [JwtSecurityModule],
  providers: [TasksService],
  controllers: [TasksController],
  exports: [TasksService],
})
export class TasksModule {}
