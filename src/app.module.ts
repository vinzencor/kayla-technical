import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PatientsModule } from './patients/patients.module';
import { TenantsModule } from './tenants/tenants.module';
import { AuthModule } from './auth/auth.module';
import { TenantContextMiddleware } from './tenancy/tenant-context.middleware';
import { TenantModule } from './tenancy/tenant.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [TenantModule, AuthModule, TenantsModule, UsersModule, PatientsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(TenantContextMiddleware).forRoutes('users', 'patients');
  }
}
