import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Permissions } from '../../../../shared/auth/decorators/permissions.decorator';
import { Roles } from '../../../../shared/auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../../shared/auth/guards/jwt-auth.guard';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserOutputDto } from '../dto/user-output.dto';
import { UserPagedResponseDto } from '../dto/user-paged-response.dto';
import { UserQueryDto } from '../dto/user-query.dto';
import type { UsersServicePort } from '../ports/users-service.port';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Roles('ADMIN')
@Controller('v1/users')
export class UsersController {
  constructor(
    @Inject(TOKENS.USERS_SERVICE)
    private readonly usersService: UsersServicePort,
  ) {}

  @Post()
  @Permissions('users:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar usuário' })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({ type: UserOutputDto })
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  @Permissions('users:read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Listar usuários' })
  @ApiOkResponse({ type: UserPagedResponseDto })
  findAll(@Query() query: UserQueryDto) {
    return this.usersService.findAll(query);
  }

  @Get(':id')
  @Permissions('users:read')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: UserOutputDto })
  findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.usersService.findOne(id);
  }

  @Put(':id')
  @Permissions('users:update')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id' })
  @ApiBody({ type: UpdateUserDto })
  @ApiOkResponse({ type: UserOutputDto })
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @Permissions('users:delete')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id' })
  @ApiOkResponse({ type: UserOutputDto })
  remove(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.usersService.remove(id);
  }
}
