import { Injectable } from '@nestjs/common';
import { DataSource, DataSourceOptions } from 'typeorm';
import { PlatformTenant, PlatformUser } from '../schemas';

@Injectable()
export class PlatformDataSourceFactory {
  private dataSource?: DataSource;

  private getOptions(): DataSourceOptions {
    return {
      type: 'postgres',
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      username: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASSWORD ?? 'postgres',
      database: process.env.DB_NAME ?? 'b2b_healthcare',
      entities: [PlatformTenant, PlatformUser],
      synchronize: true,
    };
  }

  async getDataSource(): Promise<DataSource> {
    if (!this.dataSource) {
      this.dataSource = new DataSource(this.getOptions());
      await this.dataSource.initialize();
    }

    return this.dataSource;
  }
}
