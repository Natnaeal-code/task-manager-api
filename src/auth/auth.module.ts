import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersModule } from '../users/users.module.js';
import { JwtSecurityModule } from './jwt-security/jwt-security.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';

@Module({
  imports: [
    UsersModule,
    JwtSecurityModule,
    NotificationsModule,
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}