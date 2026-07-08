import { IsEmail, IsString, Length, Matches } from 'class-validator';

export class TenantLoginDto {
  @IsString()
  @Matches(/^[a-z0-9_\-]{2,80}$/)
  tenantSlug!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @Length(8, 100)
  password!: string;
}
