import { IsIn, IsString } from 'class-validator';
import { TENANT_USER_ROLES } from '../../iam/permissions.types';

export class AssignRoleDto {
  @IsString()
  @IsIn(TENANT_USER_ROLES)
  role!: (typeof TENANT_USER_ROLES)[number];
}
