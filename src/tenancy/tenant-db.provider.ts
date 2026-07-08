import { Provider, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { DataSource } from 'typeorm';
import { TENANT_DATA_SOURCE, TENANT_ID } from '../common/constants/di-tokens';
import { TenantConnectionFactory } from './tenant-connection.factory';

export const TenantIdProvider: Provider = {
  provide: TENANT_ID,
  scope: Scope.REQUEST,
  inject: [REQUEST],
  useFactory: (request: Request): string => {
    return request.tenantId!;
  },
};

export const TenantDataSourceProvider: Provider = {
  provide: TENANT_DATA_SOURCE,
  scope: Scope.REQUEST,
  inject: [TENANT_ID, TenantConnectionFactory],
  useFactory: async (
    tenantId: string,
    connectionFactory: TenantConnectionFactory,
  ): Promise<DataSource> => {
    return connectionFactory.getTenantDataSource(tenantId);
  },
};
