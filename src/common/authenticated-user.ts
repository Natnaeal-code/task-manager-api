import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { User } from '../users/user.interface.js';

export type AuthenticatedUser = Pick<User, 'id' | 'role'>;

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser =>
    ctx.switchToHttp().getRequest().user,
);