import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { TOKENS } from '../../tokens/tokens';
import { getRequiredEnv } from '../../config/env';
import { RequestContextStore } from '../../request-context/request-context.store';
import type { UsersServicePort } from '../../../modules/users/application/ports/users-service.port';

type AccessTokenPayload = {
  sub: string;
  email: string;
  type: 'access';
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @Inject(TOKENS.USERS_SERVICE)
    private readonly usersService: UsersServicePort,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: getRequiredEnv('JWT_SECRET'),
    });
  }

  async validate(payload: AccessTokenPayload) {
    if (payload.type !== 'access') {
      throw new UnauthorizedException('Invalid access token');
    }

    const user = await this.usersService.getAuthenticatedUserById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User not found or inactive');
    }

    RequestContextStore.set({ userId: user.id });
    return user;
  }
}
