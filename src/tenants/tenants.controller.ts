import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RequirePermission } from '../iam/permissions.decorator';
import { PermissionsGuard } from '../iam/permissions.guard';
import { CreateTenantAdminDto } from './dto/create-tenant-admin.dto';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { TenantsService } from './tenants.service';

@Controller('tenants')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get()
  @RequirePermission('tenant:view')
  listTenants() {
    return this.tenantsService.listTenants();
  }

  @Post()
  @RequirePermission('tenant:create')
  createTenant(@Body() payload: CreateTenantDto) {
    return this.tenantsService.createTenant(payload);
  }

  @Post(':tenantSlug/admins')
  @RequirePermission('tenant_admin:create')
  createTenantAdmin(
    @Param('tenantSlug') tenantSlug: string,
    @Body() payload: CreateTenantAdminDto,
  ) {
    return this.tenantsService.createTenantAdmin(tenantSlug, payload);
  }
}
