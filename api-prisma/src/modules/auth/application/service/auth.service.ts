import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { getRequiredEnv } from '../../../../shared/config/env';
import { TOKENS } from '../../../../shared/tokens/tokens';
import type { UsersServicePort } from '../../../users/application/ports/users-service.port';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { LogoutDto } from '../dto/logout.dto';
import { AuthResponseDto } from '../dto/auth-response.dto';

type RefreshTokenPayload = {
  sub: string;
  email: string;
  type: 'refresh';
  tokenId: string;
};

function parseExpirationToDate(value: string): Date {
  const match = value.match(/^(\d+)([smhd])$/);
  if (!match) {
    const seconds = Number(value);
    return new Date(Date.now() + seconds * 1000);
  }

  const amount = Number(match[1]);
  const unit = match[2];
  const multiplier =
    unit === 's' ? 1000 : unit === 'm' ? 60_000 : unit === 'h' ? 3_600_000 : 86_400_000;
  return new Date(Date.now() + amount * multiplier);
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(TOKENS.USERS_SERVICE)
    private readonly usersService: UsersServicePort,
    private readonly jwtService: JwtService,
  ) {}

  private accessTokenExpires(): string {
    return getRequiredEnv('JWT_ACCESS_TOKEN_EXPIRES');
  }

  private refreshTokenExpires(): string {
    return getRequiredEnv('JWT_REFRESH_TOKEN_EXPIRES');
  }

  private async issueTokens(user: {
    id: string;
    email: string;
    roles: string[];
    permissions: string[];
  }): Promise<AuthResponseDto> {
    const refreshTokenId = randomUUID();
    const refreshTokenExpiresAt = parseExpirationToDate(this.refreshTokenExpires());
    const accessPayload = {
      sub: user.id,
      email: user.email,
      type: 'access' as const,
    };

    const refreshPayload: RefreshTokenPayload = {
      sub: user.id,
      email: user.email,
      type: 'refresh',
      tokenId: refreshTokenId,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: getRequiredEnv('JWT_SECRET'),
        expiresIn: this.accessTokenExpires() as never,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: getRequiredEnv('JWT_SECRET'),
        expiresIn: this.refreshTokenExpires() as never,
      }),
    ]);

    await this.usersService.storeRefreshToken(
      user.id,
      await bcrypt.hash(refreshToken, 10),
      refreshTokenExpiresAt,
      refreshTokenId,
    );

    return {
      accessToken,
      refreshToken,
      accessTokenExpiresIn: this.accessTokenExpires(),
      refreshTokenExpiresIn: this.refreshTokenExpires(),
      user,
    };
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.usersService.findByEmail(dto.email.toLowerCase());
    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.issueTokens({
      id: user.id,
      email: user.email,
      roles: user.roles,
      permissions: user.permissions,
    });
  }

  async refresh(dto: RefreshTokenDto): Promise<AuthResponseDto> {
    const payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(dto.refreshToken, {
      secret: getRequiredEnv('JWT_SECRET'),
    });

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const stored = await this.usersService.findRefreshTokenById(payload.tokenId);
    if (!stored || stored.userId !== payload.sub || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token revoked or expired');
    }

    const matches = await bcrypt.compare(dto.refreshToken, stored.tokenHash);
    if (!matches) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.usersService.revokeRefreshToken(stored.id);
    const user = await this.usersService.getAuthenticatedUserById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return this.issueTokens(user);
  }

  async logout(dto: LogoutDto): Promise<{ success: true }> {
    const payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(dto.refreshToken, {
      secret: getRequiredEnv('JWT_SECRET'),
      ignoreExpiration: true,
    });

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const stored = await this.usersService.findRefreshTokenById(payload.tokenId);
    if (stored && stored.userId === payload.sub && !stored.revokedAt) {
      await this.usersService.revokeRefreshToken(stored.id);
    }

    return { success: true };
  }
}
