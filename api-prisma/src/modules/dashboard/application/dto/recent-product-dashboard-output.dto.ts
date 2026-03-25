import { ApiProperty } from '@nestjs/swagger';

export class RecentProductDashboardOutputDto {
  @ApiProperty({ example: '00000000-0000-4000-8000-000000000010' })
  id!: string;

  @ApiProperty({ example: 'Teclado Gamer' })
  name!: string;

  @ApiProperty({ example: 'Perifericos' })
  categoryName!: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;
}
