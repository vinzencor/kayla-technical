export type Permission =
  | 'tenant:view'
  | 'tenant:create'
  | 'tenant_admin:create'
  | 'user:create'
  | 'user:assign_role'
  | 'view_records'
  | 'create_records'
  | 'edit_records'
  | 'delete_records';

export type UserRole =
  | 'platform_admin'
  | 'tenant_admin'
  | 'manager'
  | 'doctor'
  | 'nurse'
  | 'auditor';

export type TenantUserRole = Exclude<UserRole, 'platform_admin'>;

export const TENANT_USER_ROLES: TenantUserRole[] = [
  'tenant_admin',
  'manager',
  'doctor',
  'nurse',
  'auditor',
];

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  platform_admin: ['tenant:view', 'tenant:create', 'tenant_admin:create'],
  tenant_admin: [
    'user:create',
    'user:assign_role',
    'view_records',
    'create_records',
    'edit_records',
    'delete_records',
  ],
  manager: ['view_records', 'create_records', 'edit_records'],
  doctor: ['view_records', 'create_records', 'edit_records'],
  nurse: ['view_records', 'create_records'],
  auditor: ['view_records'],
};
