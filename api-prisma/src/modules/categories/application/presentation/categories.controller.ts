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
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../../../../shared/auth/guards/jwt-auth.guard';
import { Permissions } from '../../../../shared/auth/decorators/permissions.decorator';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { CrudControllerBase } from '../../../../shared/contracts/crud-controller.base';
import { HttpErrorResponseDto } from '../../../../shared/errors/http-error-response.dto';
import { AppLogger } from '../../../../shared/logging/logger.service';

import type { CategoryServicePort } from '../ports/category-service.port';

import { CategoryOutput } from '../dto/category-output.dto';
import { CategoryQueryDto } from '../dto/category-query.dto';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';
import { CategoryPagedResponseDto } from '../dto/category-paged-response.dto';

@ApiTags('Categories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('v1/categories')
export class CategoriesController extends CrudControllerBase<
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryQueryDto,
  CategoryOutput,
  CategoryPagedResponseDto
> {
  constructor(
    @Inject(TOKENS.CATEGORIES_SERVICE)
    protected readonly service: CategoryServicePort,
    logger: AppLogger,
  ) {
    super(service, logger);
  }

  @Post()
  @Permissions('categories:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar categoria' })
  @ApiBody({ type: CreateCategoryDto })
  @ApiCreatedResponse({ description: 'Categoria criada com sucesso', type: CategoryOutput })
  @ApiBadRequestResponse({ description: 'Dados inválidos', type: HttpErrorResponseDto })
  async create(@Body() dto: CreateCategoryDto, @Req() request: any): Promise<CategoryOutput> {
    return super.create(dto, request);
  }

  @Get()
  @Permissions('categories:read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Listar categorias' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String, example: 'ele' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['name', 'createdAt', 'updatedAt'], example: 'name' })
  @ApiQuery({ name: 'sortDir', required: false, enum: ['asc', 'desc'], example: 'asc' })
  @ApiOkResponse({ description: 'Lista paginada de categorias', type: CategoryPagedResponseDto })
  async findAll(
    @Query() query: CategoryQueryDto,
    @Req() request: any,
  ): Promise<CategoryPagedResponseDto> {
    return (await super.findAll(query, request)) as any;
  }

  @Get(':id')
  @Permissions('categories:read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buscar categoria por ID' })
  @ApiParam({ name: 'id', type: String, example: 'c1a2b3d4-0000-0000-0000-000000000000' })
  @ApiOkResponse({ description: 'Categoria encontrada', type: CategoryOutput })
  @ApiNotFoundResponse({ description: 'Categoria não encontrada', type: HttpErrorResponseDto })
  @ApiBadRequestResponse({ description: 'ID inválido', type: HttpErrorResponseDto })
  async findOne(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() request: any,
  ): Promise<CategoryOutput> {
    return super.findOne(id, request);
  }

  @Put(':id')
  @Permissions('categories:update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar categoria' })
  @ApiParam({ name: 'id', type: String, example: 'c1a2b3d4-0000-0000-0000-000000000000' })
  @ApiBody({ type: UpdateCategoryDto })
  @ApiOkResponse({ description: 'Categoria atualizada', type: CategoryOutput })
  @ApiBadRequestResponse({ description: 'Dados inválidos', type: HttpErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Categoria não encontrada', type: HttpErrorResponseDto })
  async update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateCategoryDto,
    @Req() request: any,
  ): Promise<CategoryOutput> {
    return super.update(id, dto, request);
  }

  @Delete(':id')
  @Permissions('categories:delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remover categoria' })
  @ApiParam({ name: 'id', type: String, example: 'c1a2b3d4-0000-0000-0000-000000000000' })
  @ApiOkResponse({ description: 'Categoria removida', type: CategoryOutput })
  @ApiNotFoundResponse({ description: 'Categoria não encontrada', type: HttpErrorResponseDto })
  @ApiBadRequestResponse({ description: 'ID inválido', type: HttpErrorResponseDto })
  async remove(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() request: any,
  ): Promise<CategoryOutput> {
    return super.remove(id, request);
  }
}
