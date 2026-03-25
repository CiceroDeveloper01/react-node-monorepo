import { ApiProperty } from '@nestjs/swagger';

export class AddressLookupOutputDto {
  @ApiProperty({ example: '01001-000' })
  zipCode!: string;

  @ApiProperty({ example: 'Praca da Se' })
  street!: string;

  @ApiProperty({ example: 'lado impar', required: false })
  complement!: string;

  @ApiProperty({ example: 'Se' })
  district!: string;

  @ApiProperty({ example: 'Sao Paulo' })
  city!: string;

  @ApiProperty({ example: 'SP' })
  state!: string;
}
