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
import { CrudControllerBase } from '../../../../shared/contracts/crud-controller.base';
import { HttpErrorResponseDto } from '../../../../shared/errors/http-error-response.dto';
import { AppLogger } from '../../../../shared/logging/logger.service';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { CreateSupplierDto } from '../dto/create-supplier.dto';
import { SupplierOutputDto } from '../dto/supplier-output.dto';
import { SupplierPagedResponseDto } from '../dto/supplier-paged-response.dto';
import { SupplierQueryDto } from '../dto/supplier-query.dto';
import { UpdateSupplierDto } from '../dto/update-supplier.dto';
import type { SupplierServicePort } from '../ports/supplier-service.port';

@ApiTags('Suppliers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('v1/suppliers')
export class SuppliersController extends CrudControllerBase<
  CreateSupplierDto,
  UpdateSupplierDto,
  SupplierQueryDto,
  SupplierOutputDto,
  SupplierPagedResponseDto
> {
  constructor(
    @Inject(TOKENS.SUPPLIERS_SERVICE)
    protected readonly service: SupplierServicePort,
    logger: AppLogger,
  ) {
    super(service, logger);
  }

  @Post()
  @Permissions('suppliers:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar supplier' })
  @ApiBody({ type: CreateSupplierDto })
  @ApiCreatedResponse({ description: 'Supplier criado com sucesso', type: SupplierOutputDto })
  @ApiBadRequestResponse({ description: 'Dados inválidos', type: HttpErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Erro interno', type: HttpErrorResponseDto })
  async create(@Body() dto: CreateSupplierDto, @Req() request: any): Promise<SupplierOutputDto> {
    return super.create(dto, request);
  }

  @Get()
  @Permissions('suppliers:read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Listar suppliers' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String, example: 'xpto' })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['companyName', 'email', 'cnpj', 'createdAt', 'updatedAt'],
    example: 'companyName',
  })
  @ApiQuery({ name: 'sortDir', required: false, enum: ['asc', 'desc'], example: 'asc' })
  @ApiOkResponse({ description: 'Lista paginada de suppliers', type: SupplierPagedResponseDto })
  async findAll(
    @Query() query: SupplierQueryDto,
    @Req() request: any,
  ): Promise<SupplierPagedResponseDto> {
    return (await super.findAll(query, request)) as any;
  }

  @Get(':id')
  @Permissions('suppliers:read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buscar supplier por ID' })
  @ApiParam({ name: 'id', type: String, example: 's1a2b3d4-0000-0000-0000-000000000000' })
  @ApiOkResponse({ description: 'Supplier encontrado', type: SupplierOutputDto })
  @ApiBadRequestResponse({ description: 'ID inválido', type: HttpErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Supplier não encontrado', type: HttpErrorResponseDto })
  async findOne(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() request: any,
  ): Promise<SupplierOutputDto> {
    return super.findOne(id, request);
  }

  @Put(':id')
  @Permissions('suppliers:update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar supplier' })
  @ApiParam({ name: 'id', type: String, example: 's1a2b3d4-0000-0000-0000-000000000000' })
  @ApiBody({ type: UpdateSupplierDto })
  @ApiOkResponse({ description: 'Supplier atualizado', type: SupplierOutputDto })
  @ApiBadRequestResponse({ description: 'Dados inválidos', type: HttpErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Supplier não encontrado', type: HttpErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Erro interno', type: HttpErrorResponseDto })
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateSupplierDto,
    @Req() request: any,
  ): Promise<SupplierOutputDto> {
    return super.update(id, dto, request);
  }

  @Delete(':id')
  @Permissions('suppliers:delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remover supplier' })
  @ApiParam({ name: 'id', type: String, example: 's1a2b3d4-0000-0000-0000-000000000000' })
  @ApiOkResponse({ description: 'Supplier removido', type: SupplierOutputDto })
  @ApiBadRequestResponse({ description: 'ID inválido', type: HttpErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Supplier não encontrado', type: HttpErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Erro interno', type: HttpErrorResponseDto })
  async remove(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() request: any,
  ): Promise<SupplierOutputDto> {
    return super.remove(id, request);
  }
}
