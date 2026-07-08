import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { hash } from 'bcryptjs';
import { PlatformDataSourceFactory } from '../tenancy/platform-data-source.factory';
import { TenantConnectionFactory } from '../tenancy/tenant-connection.factory';
import { HospitalUser, PlatformTenant } from '../schemas';
import { CreateTenantAdminDto } from './dto/create-tenant-admin.dto';
import { CreateTenantDto } from './dto/create-tenant.dto';

@Injectable()
export class TenantsService {
  constructor(
    private readonly platformDataSourceFactory: PlatformDataSourceFactory,
    private readonly tenantConnectionFactory: TenantConnectionFactory,
  ) {}

  async listTenants() {
    const dataSource = await this.platformDataSourceFactory.getDataSource();
    const tenantRepository = dataSource.getRepository(PlatformTenant);
    const tenants = await tenantRepository.find({
      order: { createdAt: 'DESC' },
    });

    return tenants.map((tenant) => ({
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      schemaName: tenant.schemaName,
      isActive: tenant.isActive,
      createdAt: tenant.createdAt,
    }));
  }

  async createTenant(payload: CreateTenantDto) {
    const dataSource = await this.platformDataSourceFactory.getDataSource();
    const tenantRepository = dataSource.getRepository(PlatformTenant);

    const slug = payload.slug.toLowerCase();
    const existing = await tenantRepository.findOne({ where: { slug } });
    if (existing) {
      throw new BadRequestException('Tenant slug already exists');
    }

    const tenant = tenantRepository.create({
      name: payload.name,
      slug,
      schemaName: `tenant_${slug.replace(/[^a-z0-9_]/g, '_')}`,
      isActive: true,
    });

    const saved = await tenantRepository.save(tenant);
    await this.tenantConnectionFactory.getTenantDataSource(saved.slug);

    return {
      id: saved.id,
      name: saved.name,
      slug: saved.slug,
      schemaName: saved.schemaName,
      isActive: saved.isActive,
    };
  }

  async createTenantAdmin(tenantSlug: string, payload: CreateTenantAdminDto) {
    const dataSource = await this.platformDataSourceFactory.getDataSource();
    const tenantRepository = dataSource.getRepository(PlatformTenant);

    const tenant = await tenantRepository.findOne({
      where: { slug: tenantSlug.toLowerCase() },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    const tenantDataSource = await this.tenantConnectionFactory.getTenantDataSource(
      tenant.slug,
    );
    const hospitalUserRepository = tenantDataSource.getRepository(HospitalUser);

    const email = payload.email.toLowerCase();
    const existing = await hospitalUserRepository.findOne({ where: { email } });
    if (existing) {
      throw new BadRequestException('Tenant user with this email already exists');
    }

    const passwordHash = await hash(payload.password, 10);
    const tenantAdmin = hospitalUserRepository.create({
      fullName: payload.fullName,
      email,
      passwordHash,
      role: 'tenant_admin',
      isActive: true,
    });

    const saved = await hospitalUserRepository.save(tenantAdmin);
    return {
      id: saved.id,
      tenantSlug: tenant.slug,
      fullName: saved.fullName,
      email: saved.email,
      role: saved.role,
    };
  }
}
