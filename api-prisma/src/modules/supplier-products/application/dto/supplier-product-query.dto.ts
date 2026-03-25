import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBooleanString, IsOptional } from 'class-validator';

export class SupplierProductQueryDto {
  @ApiPropertyOptional({ example: 'true', description: 'Filtra apenas itens preferred' })
  @IsOptional()
  @IsBooleanString()
  preferredOnly?: string;
}
