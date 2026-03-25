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
  Patch,
  Post,
  Put,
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
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../../../shared/auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../../shared/auth/guards/jwt-auth.guard';
import { Permissions } from '../../../../shared/auth/decorators/permissions.decorator';
import { HttpErrorResponseDto } from '../../../../shared/errors/http-error-response.dto';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { CreateSupplierProductDto } from '../dto/create-supplier-product.dto';
import { SupplierProductCatalogOutputDto } from '../dto/supplier-product-catalog-output.dto';
import { SupplierProductOutputDto } from '../dto/supplier-product-output.dto';
import { UpdateSupplierProductDto } from '../dto/update-supplier-product.dto';
import type { SupplierProductsServicePort } from '../ports/supplier-products-service.port';

@ApiTags('Supplier Products')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Roles('SUPPLIER', 'supplier_products')
@Controller('v1/suppliers/:supplierId/products')
export class SupplierProductsController {
  constructor(
    @Inject(TOKENS.SUPPLIER_PRODUCTS_SERVICE)
    private readonly service: SupplierProductsServicePort,
  ) {}

  @Get()
  @Permissions('supplier_products:read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Listar catálogo de produtos do fornecedor' })
  @ApiParam({ name: 'supplierId', type: String, example: '00000000-0000-4000-8000-000000000001' })
  @ApiOkResponse({ type: [SupplierProductCatalogOutputDto] })
  @ApiBadRequestResponse({ type: HttpErrorResponseDto })
  async findCatalog(
    @Param('supplierId', new ParseUUIDPipe({ version: '4' })) supplierId: string,
  ): Promise<SupplierProductCatalogOutputDto[]> {
    return this.service.findCatalog(supplierId);
  }

  @Post()
  @Permissions('supplier_products:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Adicionar produto ao catálogo do fornecedor' })
  @ApiParam({ name: 'supplierId', type: String, example: '00000000-0000-4000-8000-000000000001' })
  @ApiBody({ type: CreateSupplierProductDto })
  @ApiCreatedResponse({ type: SupplierProductOutputDto })
  @ApiBadRequestResponse({ type: HttpErrorResponseDto })
  @ApiInternalServerErrorResponse({ type: HttpErrorResponseDto })
  async create(
    @Param('supplierId', new ParseUUIDPipe({ version: '4' })) supplierId: string,
    @Body() dto: CreateSupplierProductDto,
  ): Promise<SupplierProductOutputDto> {
    return this.service.create(supplierId, dto);
  }

  @Put(':productId')
  @Permissions('supplier_products:update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar vínculo comercial de produto no fornecedor' })
  @ApiParam({ name: 'supplierId', type: String, example: '00000000-0000-4000-8000-000000000001' })
  @ApiParam({ name: 'productId', type: String, example: '00000000-0000-4000-8000-000000000010' })
  @ApiBody({ type: UpdateSupplierProductDto })
  @ApiOkResponse({ type: SupplierProductOutputDto })
  @ApiBadRequestResponse({ type: HttpErrorResponseDto })
  @ApiNotFoundResponse({ type: HttpErrorResponseDto })
  @ApiInternalServerErrorResponse({ type: HttpErrorResponseDto })
  async update(
    @Param('supplierId', new ParseUUIDPipe({ version: '4' })) supplierId: string,
    @Param('productId', new ParseUUIDPipe({ version: '4' })) productId: string,
    @Body() dto: UpdateSupplierProductDto,
  ): Promise<SupplierProductOutputDto> {
    return this.service.update(supplierId, productId, dto);
  }

  @Patch(':productId/preferred')
  @Permissions('supplier_products:update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Marcar vínculo como preferred' })
  @ApiParam({ name: 'supplierId', type: String, example: '00000000-0000-4000-8000-000000000001' })
  @ApiParam({ name: 'productId', type: String, example: '00000000-0000-4000-8000-000000000010' })
  @ApiOkResponse({ type: SupplierProductOutputDto })
  @ApiBadRequestResponse({ type: HttpErrorResponseDto })
  @ApiNotFoundResponse({ type: HttpErrorResponseDto })
  async markPreferred(
    @Param('supplierId', new ParseUUIDPipe({ version: '4' })) supplierId: string,
    @Param('productId', new ParseUUIDPipe({ version: '4' })) productId: string,
  ): Promise<SupplierProductOutputDto> {
    return this.service.markPreferred(supplierId, productId);
  }

  @Delete(':productId')
  @Permissions('supplier_products:delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remover vínculo do catálogo do fornecedor' })
  @ApiParam({ name: 'supplierId', type: String, example: '00000000-0000-4000-8000-000000000001' })
  @ApiParam({ name: 'productId', type: String, example: '00000000-0000-4000-8000-000000000010' })
  @ApiOkResponse({ type: SupplierProductOutputDto })
  @ApiBadRequestResponse({ type: HttpErrorResponseDto })
  @ApiNotFoundResponse({ type: HttpErrorResponseDto })
  @ApiInternalServerErrorResponse({ type: HttpErrorResponseDto })
  async remove(
    @Param('supplierId', new ParseUUIDPipe({ version: '4' })) supplierId: string,
    @Param('productId', new ParseUUIDPipe({ version: '4' })) productId: string,
  ): Promise<SupplierProductOutputDto> {
    return this.service.remove(supplierId, productId);
  }
}
