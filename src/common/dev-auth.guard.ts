import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { AuthenticatedUser } from './authenticated-user.js';

@Injectable()
export class DevAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const id = request.headers['x-user-id'];
    const role = request.headers['x-user-role'];

    if (typeof id !== 'string' || !id || (role !== 'user' && role !== 'staff')) {
      throw new UnauthorizedException(
        'Send x-user-id and x-user-role (user | staff) headers',
      );
    }

    request.user = { id, role } satisfies AuthenticatedUser;
    return true;
  }
}