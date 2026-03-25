import { AuthenticatedUser } from '../../../../shared/auth/authenticated-user.interface';
import { PagedResponseDto } from '../../../../shared/pagination/paged-response.dto';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserOutputDto } from '../dto/user-output.dto';
import { UserQueryDto } from '../dto/user-query.dto';

export interface UsersServicePort {
  create(dto: CreateUserDto): Promise<UserOutputDto>;
  findAll(query: UserQueryDto): Promise<PagedResponseDto<UserOutputDto>>;
  findOne(id: string): Promise<UserOutputDto>;
  update(id: string, dto: UpdateUserDto): Promise<UserOutputDto>;
  remove(id: string): Promise<UserOutputDto>;
  findByEmail(email: string): Promise<{
    id: string;
    email: string;
    passwordHash: string;
    status: string;
    roles: string[];
    permissions: string[];
  } | null>;
  getAuthenticatedUserById(id: string): Promise<AuthenticatedUser | null>;
  storeRefreshToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
    id?: string,
  ): Promise<{ id: string }>;
  findRefreshTokenById(id: string): Promise<{
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    revokedAt: Date | null;
  } | null>;
  revokeRefreshToken(id: string): Promise<void>;
}
