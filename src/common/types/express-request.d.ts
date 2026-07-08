import { UserRole } from '../../iam/permissions.types';

declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
      user?: {
        id: string;
        role: UserRole;
        tenantSlug?: string;
        permissions: string[];
      };
    }
  }
}

export {};
