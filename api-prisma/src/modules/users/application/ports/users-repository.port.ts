import { RepositoryPort } from '../../../../shared/contracts/repository.port';

export type UserStatus = 'ACTIVE' | 'INACTIVE';

export type UserPermissionAssignment = {
  roleId: string;
  roleName: string;
  permissionNames: string[];
};

export type UserRoleAssignmentRecord = {
  roleName: string;
  permissionNames: string[];
};

export type UserRecord = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  status: UserStatus;
  roles: UserPermissionAssignment[];
  createdAt: Date;
  updatedAt: Date;
};

export type UserQuery = {
  page?: number;
  limit?: number;
  search?: string;
  status?: UserStatus;
};

export type CreateUserRecord = {
  name: string;
  email: string;
  passwordHash: string;
  roles: UserRoleAssignmentRecord[];
};

export type UpdateUserRecord = {
  name?: string;
  email?: string;
  passwordHash?: string;
  status?: UserStatus;
  roles?: UserRoleAssignmentRecord[];
};

export type RefreshTokenRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export interface UsersRepositoryPort
  extends RepositoryPort<UserRecord, CreateUserRecord, UpdateUserRecord, UserQuery> {
  findByEmail(email: string): Promise<UserRecord | null>;
  storeRefreshToken(data: {
    id?: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<RefreshTokenRecord>;
  findRefreshTokenById(id: string): Promise<RefreshTokenRecord | null>;
  revokeRefreshToken(id: string): Promise<void>;
}
