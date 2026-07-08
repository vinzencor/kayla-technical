import { Injectable } from '@nestjs/common';
import { DataSource, DataSourceOptions } from 'typeorm';
import { HospitalUser, PatientRecord } from '../schemas';

@Injectable()
export class TenantConnectionFactory {
  private readonly tenantDataSources = new Map<string, DataSource>();
  private adminDataSource?: DataSource;

  private getBaseOptions(): DataSourceOptions {
    return {
      type: 'postgres',
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      username: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASSWORD ?? 'postgres',
      database: process.env.DB_NAME ?? 'b2b_healthcare',
      entities: [PatientRecord, HospitalUser],
      synchronize: true,
    };
  }

  private sanitizeTenantId(rawTenantId: string): string {
    return rawTenantId.toLowerCase().replace(/[^a-z0-9_]/g, '_');
  }

  private async getAdminDataSource(): Promise<DataSource> {
    if (!this.adminDataSource) {
      this.adminDataSource = new DataSource({
        ...this.getBaseOptions(),
        // Admin datasource works without schema to initialize tenant schemas.
        synchronize: false,
      });
      await this.adminDataSource.initialize();
    }

    return this.adminDataSource;
  }

  async getTenantDataSource(tenantId: string): Promise<DataSource> {
    const sanitizedTenantId = this.sanitizeTenantId(tenantId);
    const schema = `tenant_${sanitizedTenantId}`;

    if (this.tenantDataSources.has(schema)) {
      return this.tenantDataSources.get(schema)!;
    }

    const adminDataSource = await this.getAdminDataSource();
    await adminDataSource.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);

    const options = {
      ...this.getBaseOptions(),
      schema,
      synchronize: true,
    } as DataSourceOptions;

    const tenantDataSource = new DataSource(options);

    await tenantDataSource.initialize();
    this.tenantDataSources.set(schema, tenantDataSource);
    return tenantDataSource;
  }

  async closeAll(): Promise<void> {
    const closePromises = Array.from(this.tenantDataSources.values()).map(
      async (dataSource) => {
        if (dataSource.isInitialized) {
          await dataSource.destroy();
        }
      },
    );

    await Promise.all(closePromises);
    this.tenantDataSources.clear();

    if (this.adminDataSource?.isInitialized) {
      await this.adminDataSource.destroy();
    }

    this.adminDataSource = undefined;
  }
}
