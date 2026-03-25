import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SupplierProductOutputDto {
  @ApiProperty({ example: '00000000-0000-4000-8000-000000000001' })
  supplierId!: string;

  @ApiProperty({ example: '00000000-0000-4000-8000-000000000010' })
  productId!: string;

  @ApiProperty({ example: 19.9 })
  cost!: number;

  @ApiPropertyOptional({ example: 3 })
  leadTimeDays?: number;

  @ApiPropertyOptional({ example: 10 })
  minOrderQty?: number;

  @ApiPropertyOptional({ example: 'SUP-001' })
  supplierSku?: string;

  @ApiProperty({ example: false })
  isPreferred!: boolean;

  @ApiPropertyOptional({ example: 'Produto XPTO' })
  productName?: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}
