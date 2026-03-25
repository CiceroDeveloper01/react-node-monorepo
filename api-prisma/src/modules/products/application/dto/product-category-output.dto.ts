import { ApiProperty } from '@nestjs/swagger';

export class ProductCategoryOutputDto {
  @ApiProperty({ example: '00000000-0000-4000-8000-000000000100' })
  categoryId!: string;

  @ApiProperty({ example: 'Computadores' })
  name!: string;
}
