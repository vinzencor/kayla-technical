import { IsEmail, IsString, Length } from 'class-validator';

export class CreateTenantAdminDto {
  @IsString()
  @Length(3, 120)
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @Length(8, 100)
  password!: string;
}
