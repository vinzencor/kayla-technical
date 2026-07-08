import { Global, Module } from '@nestjs/common';
import { PlatformDataSourceFactory } from './platform-data-source.factory';
import { TenantConnectionFactory } from './tenant-connection.factory';
import { TenantDataSourceProvider, TenantIdProvider } from './tenant-db.provider';

@Global()
@Module({
  providers: [
    TenantConnectionFactory,
    PlatformDataSourceFactory,
    TenantIdProvider,
    TenantDataSourceProvider,
  ],
  exports: [
    TenantConnectionFactory,
    PlatformDataSourceFactory,
    TenantIdProvider,
    TenantDataSourceProvider,
  ],
})
export class TenantModule {}
