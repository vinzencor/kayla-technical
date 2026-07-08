import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PlatformLoginDto } from './dto/platform-login.dto';
import { TenantLoginDto } from './dto/tenant-login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('platform/login')
  loginPlatform(@Body() payload: PlatformLoginDto) {
    return this.authService.loginPlatform(payload);
  }

  @Post('tenant/login')
  loginTenant(@Body() payload: TenantLoginDto) {
    return this.authService.loginTenant(payload);
  }
}
