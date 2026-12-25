
import {
  Controller,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import type { Request } from 'express';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    role: 'user' | 'staff';
  };
}

@Controller('users')
export class UsersController {
  // Any authenticated user can view their own profile
  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(@Req() request: AuthenticatedRequest) {
    return request.user;
  }

  // Only staff members can access this endpoint
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('staff')
  @Get('staff-dashboard')
  getStaffDashboard() {
    return {
      message: 'Welcome to the staff dashboard',
    };
  }
}
