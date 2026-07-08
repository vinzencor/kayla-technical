import { BadRequestException, Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class TenantContextMiddleware implements NestMiddleware {
  private shouldValidateTenantHeader(req: Request): boolean {
    const requestPath = req.originalUrl?.split('?')[0] ?? req.path;
    return (
      requestPath.startsWith('/users') || requestPath.startsWith('/patients')
    );
  }

  use(req: Request, _res: Response, next: NextFunction): void {
    if (!this.shouldValidateTenantHeader(req)) {
      next();
      return;
    }

    const tenantId = req.header('tenant-id');

    if (!tenantId) {
      throw new BadRequestException('Missing tenant-id header');
    }

    req.tenantId = tenantId;
    next();
  }
}
