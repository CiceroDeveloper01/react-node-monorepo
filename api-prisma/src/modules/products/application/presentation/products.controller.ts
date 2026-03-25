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
import { CreateProductDto } from '../dto/create-product.dto';
import { ProductOutputDto } from '../dto/product-output.dto';
import { ProductPagedResponseDto } from '../dto/product-paged-response.dto';
import { ProductQueryDto } from '../dto/product-query.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import type { ProductServicePort } from '../ports/product-service.port';

@ApiTags('Products')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('v1/products')
export class ProductsController extends CrudControllerBase<
  CreateProductDto,
  UpdateProductDto,
  ProductQueryDto,
  ProductOutputDto,
  ProductPagedResponseDto
> {
  constructor(
    @Inject(TOKENS.PRODUCTS_SERVICE)
    protected readonly service: ProductServicePort,
    logger: AppLogger,
  ) {
    super(service, logger);
  }

  @Post()
  @Permissions('products:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar produto' })
  @ApiBody({ type: CreateProductDto })
  @ApiCreatedResponse({ description: 'Produto criado com sucesso', type: ProductOutputDto })
  @ApiBadRequestResponse({ description: 'Dados invalidos', type: HttpErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Erro interno', type: HttpErrorResponseDto })
  async create(@Body() dto: CreateProductDto, @Req() request: any): Promise<ProductOutputDto> {
    return super.create(dto, request);
  }

  @Get()
  @Permissions('products:read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Listar produtos' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String, example: 'teclado' })
  @ApiQuery({
    name: 'categoryId',
    required: false,
    type: String,
    example: '00000000-0000-4000-8000-000000000100',
  })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['name', 'createdAt', 'updatedAt'], example: 'name' })
  @ApiQuery({ name: 'sortDir', required: false, enum: ['asc', 'desc'], example: 'asc' })
  @ApiOkResponse({ description: 'Lista paginada de produtos', type: ProductPagedResponseDto })
  async findAll(
    @Query() query: ProductQueryDto,
    @Req() request: any,
  ): Promise<ProductPagedResponseDto> {
    return (await super.findAll(query, request)) as any;
  }

  @Get(':id')
  @Permissions('products:read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buscar produto por ID' })
  @ApiParam({ name: 'id', type: String, example: '00000000-0000-4000-8000-000000000010' })
  @ApiOkResponse({ description: 'Produto encontrado', type: ProductOutputDto })
  @ApiBadRequestResponse({ description: 'ID invalido', type: HttpErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Produto nao encontrado', type: HttpErrorResponseDto })
  async findOne(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() request: any,
  ): Promise<ProductOutputDto> {
    return super.findOne(id, request);
  }

  @Put(':id')
  @Permissions('products:update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar produto' })
  @ApiParam({ name: 'id', type: String, example: '00000000-0000-4000-8000-000000000010' })
  @ApiBody({ type: UpdateProductDto })
  @ApiOkResponse({ description: 'Produto atualizado', type: ProductOutputDto })
  @ApiBadRequestResponse({ description: 'Dados invalidos', type: HttpErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Produto nao encontrado', type: HttpErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Erro interno', type: HttpErrorResponseDto })
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateProductDto,
    @Req() request: any,
  ): Promise<ProductOutputDto> {
    return super.update(id, dto, request);
  }

  @Delete(':id')
  @Permissions('products:delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remover produto' })
  @ApiParam({ name: 'id', type: String, example: '00000000-0000-4000-8000-000000000010' })
  @ApiOkResponse({ description: 'Produto removido', type: ProductOutputDto })
  @ApiBadRequestResponse({ description: 'ID invalido', type: HttpErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Produto nao encontrado', type: HttpErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Erro interno', type: HttpErrorResponseDto })
  async remove(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() request: any,
  ): Promise<ProductOutputDto> {
    return super.remove(id, request);
  }
}
