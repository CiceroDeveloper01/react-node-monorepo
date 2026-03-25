import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthenticatedUser } from '../../../../shared/auth/authenticated-user.interface';
import { PagedResponseDto } from '../../../../shared/pagination/paged-response.dto';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { CreateUserDto } from '../dto/create-user.dto';
import { UserRoleOutputDto } from '../dto/user-role-output.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserRoleAssignmentDto } from '../dto/user-role-assignment.dto';
import { UserOutputDto } from '../dto/user-output.dto';
import { UserQueryDto } from '../dto/user-query.dto';
import type {
  UserRecord,
  UserRoleAssignmentRecord,
  UsersRepositoryPort,
} from '../ports/users-repository.port';
import type { UsersServicePort } from '../ports/users-service.port';

@Injectable()
export class UsersService implements UsersServicePort {
  constructor(
    @Inject(TOKENS.USERS_REPOSITORY)
    private readonly repo: UsersRepositoryPort,
  ) {}

  private mapRoleAssignments(assignments: UserRoleAssignmentDto[]): UserRoleAssignmentRecord[] {
    return assignments.map((assignment) => {
      const roleName = (() => {
        switch (assignment.role) {
          case 'admin':
            return 'ADMIN';
          case 'customer':
            return 'CUSTOMER';
          case 'supplier':
            return 'SUPPLIER';
          case 'supplier_products':
            return 'supplier_products';
          default:
            return assignment.role;
        }
      })();

      const permissionNames =
        assignment.role === 'admin'
          ? []
          : (assignment.permissions ?? []).map((permission) => {
              switch (assignment.role) {
                case 'customer':
                  return `customers:${permission}`;
                case 'supplier':
                  return `suppliers:${permission}`;
                case 'supplier_products':
                  return `supplier_products:${permission}`;
                default:
                  return `${assignment.role}:${permission}`;
              }
            });

      return {
        roleName,
        permissionNames,
      };
    });
  }

  private normalizeRoleNameForOutput(roleName: string): string {
    switch (roleName) {
      case 'ADMIN':
        return 'admin';
      case 'CUSTOMER':
        return 'customer';
      case 'SUPPLIER':
        return 'supplier';
      default:
        return roleName;
    }
  }

  private mapRolePermissionsForOutput(user: UserRecord): UserRoleOutputDto[] {
    return user.roles.map((role) => {
      const normalizedRole = this.normalizeRoleNameForOutput(role.roleName);
      const permissions = role.permissionNames
        .filter((permissionName) => {
          if (normalizedRole === 'admin') {
            return false;
          }

          switch (normalizedRole) {
            case 'customer':
              return permissionName.startsWith('customers:');
            case 'supplier':
              return permissionName.startsWith('suppliers:');
            case 'supplier_products':
              return permissionName.startsWith('supplier_products:');
            default:
              return permissionName.startsWith(`${normalizedRole}:`);
          }
        })
        .map((permissionName) => permissionName.split(':')[1])
        .filter(Boolean);

      return {
        role: normalizedRole,
        permissions: [...new Set(permissions)],
      };
    });
  }

  private toFlattenedPermissions(user: UserRecord): string[] {
    return [...new Set(user.roles.flatMap((role) => role.permissionNames))];
  }

  private toOutput(user: UserRecord): UserOutputDto {
    const roles = this.mapRolePermissionsForOutput(user);
    const permissions = this.toFlattenedPermissions(user);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      status: user.status,
      roles,
      permissions,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private toAuthenticatedRoleNames(user: UserRecord): string[] {
    return user.roles.map((role) => role.roleName);
  }

  private toOutputPermissions(user: UserRecord): string[] {
    return this.toFlattenedPermissions(user);
  }

  async create(dto: CreateUserDto): Promise<UserOutputDto> {
    const existing = await this.repo.findByEmail(dto.email.toLowerCase());
    if (existing) {
      throw new BadRequestException('User email already exists');
    }

    if (!dto.roles?.length) {
      throw new BadRequestException('At least one role is required');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const created = await this.repo.create({
      name: dto.name.trim(),
      email: dto.email.toLowerCase(),
      passwordHash,
      roles: this.mapRoleAssignments(dto.roles),
    });

    return this.toOutput(created);
  }

  async findAll(query: UserQueryDto): Promise<PagedResponseDto<UserOutputDto>> {
    const paged = await this.repo.findAll({
      page: query.page,
      limit: query.limit,
      search: query.search,
      status: query.status,
    });

    return new PagedResponseDto<UserOutputDto>({
      data: paged.data.map((user) => this.toOutput(user)),
      meta: paged.meta,
    });
  }

  async findOne(id: string): Promise<UserOutputDto> {
    const found = await this.repo.findById(id);
    if (!found) {
      throw new NotFoundException('User not found');
    }

    return this.toOutput(found);
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserOutputDto> {
    const found = await this.repo.findById(id);
    if (!found) {
      throw new NotFoundException('User not found');
    }

    if (dto.email && dto.email.toLowerCase() !== found.email) {
      const existing = await this.repo.findByEmail(dto.email.toLowerCase());
      if (existing && existing.id !== id) {
        throw new BadRequestException('User email already exists');
      }
    }

    const updated = await this.repo.update(id, {
      ...(dto.name ? { name: dto.name.trim() } : {}),
      ...(dto.email ? { email: dto.email.toLowerCase() } : {}),
      ...(dto.password ? { passwordHash: await bcrypt.hash(dto.password, 10) } : {}),
      ...(dto.status ? { status: dto.status } : {}),
      ...(dto.roles ? { roles: this.mapRoleAssignments(dto.roles) } : {}),
    });

    return this.toOutput(updated);
  }

  async remove(id: string): Promise<UserOutputDto> {
    const found = await this.repo.findById(id);
    if (!found) {
      throw new NotFoundException('User not found');
    }

    const removed = await this.repo.delete(id);
    return this.toOutput(removed);
  }

  async findByEmail(email: string) {
    const found = await this.repo.findByEmail(email.toLowerCase());
    if (!found) {
      return null;
    }

    return {
      id: found.id,
      email: found.email,
      passwordHash: found.passwordHash,
      status: found.status,
      roles: this.toAuthenticatedRoleNames(found),
      permissions: this.toOutputPermissions(found),
    };
  }

  async getAuthenticatedUserById(id: string): Promise<AuthenticatedUser | null> {
    const found = await this.repo.findById(id);
    if (!found || found.status !== 'ACTIVE') {
      return null;
    }

    return {
      id: found.id,
      email: found.email,
      status: found.status,
      roles: this.toAuthenticatedRoleNames(found),
      permissions: this.toOutputPermissions(found),
    };
  }

  async storeRefreshToken(userId: string, tokenHash: string, expiresAt: Date, id?: string) {
    return this.repo.storeRefreshToken({ id, userId, tokenHash, expiresAt });
  }

  async findRefreshTokenById(id: string) {
    return this.repo.findRefreshTokenById(id);
  }

  async revokeRefreshToken(id: string): Promise<void> {
    await this.repo.revokeRefreshToken(id);
  }
}
