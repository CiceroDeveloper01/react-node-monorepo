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
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../shared/auth/guards/jwt-auth.guard';
import { Permissions } from '../../../../shared/auth/decorators/permissions.decorator';
import {
  CrudControllerBase,
  type RequestLike,
} from '../../../../shared/contracts/crud-controller.base';
import { HttpErrorResponseDto } from '../../../../shared/errors/http-error-response.dto';
import { AppLogger } from '../../../../shared/logging/logger.service';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { Traceable } from '../../../../../observability';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { CustomerOutputDto } from '../dto/customer-output.dto';
import { CustomerPagedResponseDto } from '../dto/customer-paged-response.dto';
import { CustomerQueryDto } from '../dto/customer-query.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import type { CustomerServicePort } from '../ports/customer-service.port';

@ApiTags('Customers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('v1/customers')
@Traceable({ include: ['create', 'findAll', 'findOne', 'update', 'remove'] })
export class CustomersController extends CrudControllerBase<
  CreateCustomerDto,
  UpdateCustomerDto,
  CustomerQueryDto,
  CustomerOutputDto,
  CustomerPagedResponseDto
> {
  constructor(
    @Inject(TOKENS.CUSTOMERS_SERVICE)
    protected readonly service: CustomerServicePort,
    logger: AppLogger,
  ) {
    super(service, logger);
  }

  @Post()
  @Permissions('customers:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar cliente com enderecos' })
  @ApiBody({ type: CreateCustomerDto })
  @ApiCreatedResponse({
    description: 'Cliente criado com sucesso',
    type: CustomerOutputDto,
  })
  @ApiBadRequestResponse({
    description: 'Dados invalidos',
    type: HttpErrorResponseDto,
  })
  @ApiInternalServerErrorResponse({
    description: 'Erro interno',
    type: HttpErrorResponseDto,
  })
  async create(
    @Body() dto: CreateCustomerDto,
    @Req() request: RequestLike,
  ): Promise<CustomerOutputDto> {
    return super.create(dto, request);
  }

  @Get()
  @Permissions('customers:read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Listar clientes' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String, example: 'joao' })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['name', 'email', 'birthDate', 'createdAt', 'updatedAt'],
    example: 'name',
  })
  @ApiQuery({
    name: 'sortDir',
    required: false,
    enum: ['asc', 'desc'],
    example: 'asc',
  })
  @ApiOkResponse({
    description: 'Lista paginada de clientes',
    type: CustomerPagedResponseDto,
  })
  async findAll(
    @Query() query: CustomerQueryDto,
    @Req() request: RequestLike,
  ): Promise<CustomerPagedResponseDto> {
    return super.findAll(query, request);
  }

  @Get(':id')
  @Permissions('customers:read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buscar cliente por ID' })
  @ApiParam({
    name: 'id',
    type: String,
    example: 'c1a2b3d4-0000-0000-0000-000000000000',
  })
  @ApiOkResponse({ description: 'Cliente encontrado', type: CustomerOutputDto })
  @ApiBadRequestResponse({
    description: 'ID invalido',
    type: HttpErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Cliente nao encontrado',
    type: HttpErrorResponseDto,
  })
  async findOne(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() request: RequestLike,
  ): Promise<CustomerOutputDto> {
    return super.findOne(id, request);
  }

  @Put(':id')
  @Permissions('customers:update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar cliente e/ou enderecos' })
  @ApiParam({
    name: 'id',
    type: String,
    example: 'c1a2b3d4-0000-0000-0000-000000000000',
  })
  @ApiBody({ type: UpdateCustomerDto })
  @ApiOkResponse({ description: 'Cliente atualizado', type: CustomerOutputDto })
  @ApiBadRequestResponse({
    description: 'Dados invalidos',
    type: HttpErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Cliente nao encontrado',
    type: HttpErrorResponseDto,
  })
  @ApiInternalServerErrorResponse({
    description: 'Erro interno',
    type: HttpErrorResponseDto,
  })
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateCustomerDto,
    @Req() request: RequestLike,
  ): Promise<CustomerOutputDto> {
    return super.update(id, dto, request);
  }

  @Delete(':id')
  @Permissions('customers:delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remover cliente e seus enderecos' })
  @ApiParam({
    name: 'id',
    type: String,
    example: 'c1a2b3d4-0000-0000-0000-000000000000',
  })
  @ApiOkResponse({ description: 'Cliente removido', type: CustomerOutputDto })
  @ApiBadRequestResponse({
    description: 'ID invalido',
    type: HttpErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Cliente nao encontrado',
    type: HttpErrorResponseDto,
  })
  @ApiInternalServerErrorResponse({
    description: 'Erro interno',
    type: HttpErrorResponseDto,
  })
  async remove(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() request: RequestLike,
  ): Promise<CustomerOutputDto> {
    return super.remove(id, request);
  }
}
