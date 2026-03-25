import { ApiProperty } from '@nestjs/swagger';
import { ProductCategoryOutputDto } from './product-category-output.dto';

export class ProductOutputDto {
  @ApiProperty({ example: '00000000-0000-4000-8000-000000000010' })
  id!: string;

  @ApiProperty({ example: 'Teclado Gamer' })
  name!: string;

  @ApiProperty({ type: ProductCategoryOutputDto })
  category!: ProductCategoryOutputDto;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}
