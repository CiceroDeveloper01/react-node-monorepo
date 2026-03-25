import { Module } from '@nestjs/common';
import { TOKENS } from '../../shared/tokens/tokens';
import { UsersController } from './application/presentation/users.controller';
import { UsersService } from './application/service/users.service';
import { PrismaUsersRepository } from './infra/prisma/prisma-users.repository';

@Module({
  controllers: [UsersController],
  providers: [
    { provide: TOKENS.USERS_REPOSITORY, useClass: PrismaUsersRepository },
    { provide: TOKENS.USERS_SERVICE, useClass: UsersService },
  ],
  exports: [TOKENS.USERS_SERVICE],
})
export class UsersModule {}
