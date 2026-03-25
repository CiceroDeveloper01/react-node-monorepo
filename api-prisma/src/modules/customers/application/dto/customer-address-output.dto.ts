import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CustomerAddressOutputDto {
  @ApiProperty({ example: 'a1b2c3d4-0000-0000-0000-000000000000' })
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

  @ApiProperty({ example: 'Sao Paulo' })
  state!: string;

  @ApiProperty({ enum: ['CUSTOMER', 'SUPPLIER'], example: 'CUSTOMER' })
  origin!: 'CUSTOMER' | 'SUPPLIER';

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}
