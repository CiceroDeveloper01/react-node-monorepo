export const USER_ROLE_NAMES = [
  'admin',
  'customer',
  'supplier',
  'supplier_products',
] as const;

export const USER_PERMISSION_ACTIONS = [
  'create',
  'read',
  'update',
  'delete',
] as const;

export type UserRoleName = (typeof USER_ROLE_NAMES)[number];
export type UserPermissionAction = (typeof USER_PERMISSION_ACTIONS)[number];

export const USER_ROLE_NAME_SET = new Set<string>(USER_ROLE_NAMES);
export const USER_PERMISSION_ACTION_SET = new Set<string>(USER_PERMISSION_ACTIONS);
