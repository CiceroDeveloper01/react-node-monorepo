import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { BrazilStateEnum } from '../../../../shared/enums/brazil-state.enum';

export class AddressLookupQueryDto {
  @ApiProperty({ enum: BrazilStateEnum, example: BrazilStateEnum.SP })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsNotEmpty()
  @IsEnum(BrazilStateEnum)
  state!: BrazilStateEnum;

  @ApiProperty({ example: 'Sao Paulo' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  city!: string;

  @ApiProperty({ example: 'Domingos Jose' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  street!: string;
}
