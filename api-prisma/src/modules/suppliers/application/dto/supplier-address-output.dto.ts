import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SupplierAddressOutputDto {
  @ApiProperty({ example: 'a1a2a3a4-0000-0000-0000-000000000000' })
  id!: string;

  @ApiProperty({ example: '01001000' })
  zipCode!: string;

  @ApiProperty({ example: 'Praca da Se' })
  street!: string;

  @ApiProperty({ example: '100' })
  number!: string;

  @ApiPropertyOptional({ example: 'Apto 10' })
  complement?: string;

  @ApiProperty({ example: 'Se' })
  district!: string;

  @ApiProperty({ example: 'Sao Paulo' })
  city!: string;

  @ApiProperty({ example: 'SP' })
  state!: string;

  @ApiProperty({ enum: ['CUSTOMER', 'SUPPLIER'], example: 'SUPPLIER' })
  origin!: 'CUSTOMER' | 'SUPPLIER';

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}
