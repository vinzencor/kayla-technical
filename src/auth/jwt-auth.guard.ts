import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { verify } from 'jsonwebtoken';
import { ROLE_PERMISSIONS, UserRole } from '../iam/permissions.types';
import { JwtPayload } from './types/jwt-payload.type';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.header('authorization') ?? '';

    if (!authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing bearer token');
    }

    const token = authHeader.replace('Bearer ', '').trim();

    let payload: JwtPayload;
    try {
      payload = verify(
        token,
        process.env.JWT_SECRET ?? 'machine_test_secret',
      ) as JwtPayload;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }

    const role = payload.role as UserRole;
    request.user = {
      id: payload.sub,
      role,
      tenantSlug: payload.tenantSlug,
      permissions: ROLE_PERMISSIONS[role] ?? [],
    };

    if (
      request.tenantId &&
      payload.tenantSlug &&
      request.tenantId !== payload.tenantSlug
    ) {
      throw new ForbiddenException('Token tenant does not match tenant-id header');
    }

    return true;
  }
}
