import {
  USER_PERMISSION_ACTION_SET,
  USER_ROLE_NAME_SET,
  type UserPermissionAction,
} from './user-role.constants';

export function normalizeUserRoleName(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function normalizeUserPermissionActions(value: unknown): string[] | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (!Array.isArray(value)) {
    return [];
  }

  const actions = new Set<UserPermissionAction>();

  for (const item of value) {
    if (typeof item !== 'string') {
      continue;
    }

    const normalized = item.trim().toLowerCase();
    if (!USER_PERMISSION_ACTION_SET.has(normalized)) {
      continue;
    }

    actions.add(normalized as UserPermissionAction);
  }

  if (actions.has('update') || actions.has('delete')) {
    actions.add('read');
  }

  return [...actions];
}

export function isValidUserRoleName(value: unknown): boolean {
  return typeof value === 'string' && USER_ROLE_NAME_SET.has(value.trim().toLowerCase());
}
