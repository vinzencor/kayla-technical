import { IsEmail, IsIn, IsString, Length } from 'class-validator';
import { TENANT_USER_ROLES } from '../../iam/permissions.types';

export class CreateHospitalUserDto {
  @IsString()
  @Length(3, 120)
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @Length(8, 100)
  password!: string;

  @IsString()
  @IsIn(TENANT_USER_ROLES)
  role!: (typeof TENANT_USER_ROLES)[number];
}
