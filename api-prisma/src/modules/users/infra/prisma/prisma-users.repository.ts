import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../../prisma/prisma-service';
import { PageMetaDto } from '../../../../shared/pagination/page-meta.dto';
import { PagedResponseDto } from '../../../../shared/pagination/paged-response.dto';
import type {
  CreateUserRecord,
  RefreshTokenRecord,
  UpdateUserRecord,
  UserQuery,
  UserRecord,
  UserRoleAssignmentRecord,
  UsersRepositoryPort,
} from '../../application/ports/users-repository.port';

type PrismaUserRow = Prisma.UserGetPayload<{
  include: {
    roles: {
      include: {
        permissions: {
          include: {
            permission: true;
          };
        };
        role: {
          include: {
            permissions: {
              include: {
                permission: true;
              };
            };
          };
        };
      };
    };
  };
}>;

@Injectable()
export class PrismaUsersRepository implements UsersRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  private userInclude = {
    roles: {
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    },
  } as const;

  private mapUser(row: PrismaUserRow): UserRecord {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.passwordHash,
      status: row.status,
      roles: row.roles.map((item) => ({
        roleId: item.roleId,
        roleName: item.role.name,
        permissionNames: this.resolveEffectivePermissionNames(item),
      })),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private resolveEffectivePermissionNames(
    userRole: PrismaUserRow['roles'][number],
  ): string[] {
    const permissionNames =
      userRole.permissions.length > 0
        ? userRole.permissions.map((permission) => permission.permission.name)
        : userRole.role.permissions.map((permission) => permission.permission.name);

    return [...new Set(permissionNames)];
  }

  private async resolveRoles(roleAssignments: UserRoleAssignmentRecord[]) {
    const roleNames = roleAssignments.map((assignment) => assignment.roleName);
    const roles = await this.prisma.role.findMany({
      where: { name: { in: roleNames } },
      select: { id: true, name: true },
    });

    if (roles.length !== roleNames.length) {
      throw new Error('One or more roles do not exist');
    }

    return roles;
  }

  private async resolvePermissionIds(permissionNames: string[]): Promise<Map<string, string>> {
    const uniquePermissionNames = [...new Set(permissionNames)];
    if (uniquePermissionNames.length === 0) {
      return new Map();
    }

    const permissions = await Promise.all(
      uniquePermissionNames.map((permissionName) =>
        this.prisma.permission.upsert({
          where: { name: permissionName },
          create: {
            name: permissionName,
            description: permissionName,
          },
          update: {
            description: permissionName,
          },
          select: { id: true, name: true },
        }),
      ),
    );

    return new Map(permissions.map((permission) => [permission.name, permission.id]));
  }

  private async resolveRoleAssignments(
    roleAssignments: UserRoleAssignmentRecord[],
  ): Promise<Map<string, { roleId: string; permissionIds: string[] }>> {
    const resolvedRoles = await this.resolveRoles(roleAssignments);
    const roleIdByName = new Map(resolvedRoles.map((role) => [role.name, role.id]));
    const permissionIdByName = await this.resolvePermissionIds(
      roleAssignments.flatMap((assignment) => assignment.permissionNames),
    );

    return new Map(
      roleAssignments.map((assignment) => {
        const roleId = roleIdByName.get(assignment.roleName);
        if (!roleId) {
          throw new Error(`Role "${assignment.roleName}" does not exist`);
        }

        const permissionIds =
          assignment.roleName === 'ADMIN'
            ? []
            : assignment.permissionNames.map((permissionName) => {
                const permissionId = permissionIdByName.get(permissionName);
                if (!permissionId) {
                  throw new Error(`Permission "${permissionName}" does not exist`);
                }

                return permissionId;
              });

        return [assignment.roleName, { roleId, permissionIds }];
      }),
    );
  }

  async create(data: CreateUserRecord): Promise<UserRecord> {
    const resolvedAssignments = await this.resolveRoleAssignments(data.roles);
    const row = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        roles: {
          create: data.roles.map((assignment) => ({
            roleId: resolvedAssignments.get(assignment.roleName)!.roleId,
            permissions: {
              create: resolvedAssignments.get(assignment.roleName)!.permissionIds.map(
                (permissionId) => ({
                  permissionId,
                }),
              ),
            },
          })),
        },
      },
      include: this.userInclude,
    });

    return this.mapUser(row);
  }

  async findAll(query: UserQuery): Promise<PagedResponseDto<UserRecord>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const search = query.search?.trim();

    const where = {
      ...(query.status ? { status: query.status } : {}),
      ...(search
        ? {
            OR: [
              { email: { contains: search, mode: 'insensitive' as const } },
              { name: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: this.userInclude,
      }),
    ]);

    return new PagedResponseDto<UserRecord>({
      data: rows.map((row) => this.mapUser(row)),
      meta: new PageMetaDto({ page, limit, total }),
    });
  }

  async findById(id: string): Promise<UserRecord | null> {
    const row = await this.prisma.user.findUnique({
      where: { id },
      include: this.userInclude,
    });

    return row ? this.mapUser(row) : null;
  }

  async findByEmail(email: string): Promise<UserRecord | null> {
    const row = await this.prisma.user.findUnique({
      where: { email },
      include: this.userInclude,
    });

    return row ? this.mapUser(row) : null;
  }

  async update(id: string, data: UpdateUserRecord): Promise<UserRecord> {
    const resolvedAssignments = data.roles
      ? await this.resolveRoleAssignments(data.roles)
      : undefined;
    const row = await this.prisma.user.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.email ? { email: data.email } : {}),
        ...(data.passwordHash ? { passwordHash: data.passwordHash } : {}),
        ...(data.status ? { status: data.status } : {}),
        ...(resolvedAssignments
          ? {
              roles: {
                deleteMany: {},
                create: data.roles!.map((assignment) => ({
                  roleId: resolvedAssignments.get(assignment.roleName)!.roleId,
                  permissions: {
                    create: resolvedAssignments
                      .get(assignment.roleName)!
                      .permissionIds.map((permissionId) => ({
                        permissionId,
                      })),
                  },
                })),
              },
            }
          : {}),
      },
      include: this.userInclude,
    });

    return this.mapUser(row);
  }

  async delete(id: string): Promise<UserRecord> {
    const row = await this.prisma.user.delete({
      where: { id },
      include: this.userInclude,
    });

    return this.mapUser(row);
  }

  async storeRefreshToken(data: {
    id?: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<RefreshTokenRecord> {
    return this.prisma.refreshToken.create({
      data,
    });
  }

  async findRefreshTokenById(id: string): Promise<RefreshTokenRecord | null> {
    return this.prisma.refreshToken.findUnique({
      where: { id },
    });
  }

  async revokeRefreshToken(id: string): Promise<void> {
    await this.prisma.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }
}
