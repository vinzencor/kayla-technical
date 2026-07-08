import { UserRole } from '../../iam/permissions.types';

export interface JwtPayload {
  sub: string;
  role: UserRole;
  tenantSlug?: string;
}
