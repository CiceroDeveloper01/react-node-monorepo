import { Controller, Get, HttpCode, HttpStatus, Inject, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadGatewayResponse,
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../shared/auth/guards/jwt-auth.guard';
import { Permissions } from '../../../../shared/auth/decorators/permissions.decorator';
import { HttpErrorResponseDto } from '../../../../shared/errors/http-error-response.dto';
import { BrazilStateEnum } from '../../../../shared/enums/brazil-state.enum';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { AddressLookupOutputDto } from '../dto/address-lookup-output.dto';
import { AddressLookupQueryDto } from '../dto/address-lookup-query.dto';
import type { AddressLookupServicePort } from '../ports/address-lookup-service.port';

@ApiTags('Address Lookup')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('v1/address-lookup')
export class AddressLookupController {
  constructor(
    @Inject(TOKENS.ADDRESS_LOOKUP_SERVICE)
    private readonly service: AddressLookupServicePort,
  ) {}

  @Get('search')
  @Permissions('address_lookup:read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buscar enderecos por UF, cidade e rua' })
  @ApiQuery({ name: 'state', enum: BrazilStateEnum, required: true, example: BrazilStateEnum.SP })
  @ApiQuery({ name: 'city', type: String, required: true, example: 'Sao Paulo' })
  @ApiQuery({ name: 'street', type: String, required: true, example: 'Domingos Jose' })
  @ApiOkResponse({ description: 'Lista de enderecos encontrados', type: AddressLookupOutputDto, isArray: true })
  @ApiBadRequestResponse({ description: 'Query params invalidos', type: HttpErrorResponseDto })
  @ApiBadGatewayResponse({ description: 'ViaCEP indisponivel', type: HttpErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Erro interno', type: HttpErrorResponseDto })
  async search(@Query() query: AddressLookupQueryDto): Promise<AddressLookupOutputDto[]> {
    return this.service.search(query);
  }
}
