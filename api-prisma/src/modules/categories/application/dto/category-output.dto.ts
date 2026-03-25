import { ApiProperty } from '@nestjs/swagger';

export class CategoryOutput {
  @ApiProperty({ example: 'c1a2b3d4-0000-0000-0000-000000000000' })
  id!: string;

  @ApiProperty({ example: 'Eletrônicos' })
  name!: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}