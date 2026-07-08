import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { compare } from 'bcryptjs';
import { Secret, SignOptions, sign } from 'jsonwebtoken';
import { HospitalUser, PlatformTenant, PlatformUser } from '../schemas';
import { PlatformLoginDto } from './dto/platform-login.dto';
import { TenantLoginDto } from './dto/tenant-login.dto';
import { JwtPayload } from './types/jwt-payload.type';
import { PlatformDataSourceFactory } from 'src/tenancy/platform-data-source.factory';
import { TenantConnectionFactory } from 'src/tenancy/tenant-connection.factory';

@Injectable()
export class AuthService {
  constructor(
    private readonly platformDataSourceFactory: PlatformDataSourceFactory,
    private readonly tenantConnectionFactory: TenantConnectionFactory,
  ) {}

  private signToken(payload: JwtPayload): string {
    const secret: Secret = process.env.JWT_SECRET ?? 'machine_test_secret';
    const signOptions: SignOptions = {
      expiresIn: Number(process.env.JWT_EXPIRES_IN_SECONDS ?? 8 * 60 * 60),
    };

    return sign(payload, secret, signOptions);
  }

  async loginPlatform(payload: PlatformLoginDto) {
    const dataSource = await this.platformDataSourceFactory.getDataSource();
    const platformUserRepository = dataSource.getRepository(PlatformUser);

    const user = await platformUserRepository.findOne({
      where: { email: payload.email.toLowerCase() },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatched = await compare(payload.password, user.passwordHash);
    if (!passwordMatched) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.signToken({
      sub: user.id,
      role: 'platform_admin',
    });

    return {
      accessToken: token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: 'platform_admin',
      },
    };
  }

  async loginTenant(payload: TenantLoginDto) {
    const dataSource = await this.platformDataSourceFactory.getDataSource();
    const tenantRepository = dataSource.getRepository(PlatformTenant);

    const tenant = await tenantRepository.findOne({
      where: { slug: payload.tenantSlug.toLowerCase() },
    });

    if (!tenant || !tenant.isActive) {
      throw new UnauthorizedException('Invalid tenant or credentials');
    }

    const tenantDataSource = await this.tenantConnectionFactory.getTenantDataSource(
      tenant.slug,
    );
    const hospitalUserRepository = tenantDataSource.getRepository(HospitalUser);

    const user = await hospitalUserRepository.findOne({
      where: { email: payload.email.toLowerCase() },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid tenant credentials');
    }

    const passwordMatched = await compare(payload.password, user.passwordHash);
    if (!passwordMatched) {
      throw new UnauthorizedException('Invalid tenant credentials');
    }

    const token = this.signToken({
      sub: user.id,
      role: user.role,
      tenantSlug: tenant.slug,
    });

    return {
      accessToken: token,
      tenant: {
        id: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
      },
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    };
  }
}
