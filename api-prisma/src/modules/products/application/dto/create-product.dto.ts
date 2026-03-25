import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Teclado Gamer' })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  name!: string;

  @ApiProperty({ example: '00000000-0000-4000-8000-000000000100' })
  @IsUUID('4')
  categoryId!: string;
}
