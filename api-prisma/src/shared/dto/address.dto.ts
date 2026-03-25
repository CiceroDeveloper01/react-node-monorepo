import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export abstract class CreateAddressDto {
  @ApiProperty({ example: '01001000' })
  @IsString()
  @Matches(/^\d{8}$/)
  zipCode!: string;

  @ApiProperty({ example: 'Praca da Se' })
  @IsString()
  @IsNotEmpty()
  street!: string;

  @ApiProperty({ example: '100' })
  @IsString()
  @IsNotEmpty()
  number!: string;

  @ApiPropertyOptional({ example: 'Apto 10' })
  @IsOptional()
  @IsString()
  complement?: string;

  @ApiProperty({ example: 'Se' })
  @IsString()
  @IsNotEmpty()
  district!: string;

  @ApiProperty({ example: 'Sao Paulo' })
  @IsString()
  @IsNotEmpty()
  city!: string;

  @ApiProperty({ example: 'SP' })
  @IsString()
  @IsNotEmpty()
  state!: string;
}

export abstract class UpdateAddressDto {
  @ApiPropertyOptional({ example: '01001000' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{8}$/)
  zipCode?: string;

  @ApiPropertyOptional({ example: 'Praca da Se' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  street?: string;

  @ApiPropertyOptional({ example: '100' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  number?: string;

  @ApiPropertyOptional({ example: 'Apto 10' })
  @IsOptional()
  @IsString()
  complement?: string;

  @ApiPropertyOptional({ example: 'Se' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  district?: string;

  @ApiPropertyOptional({ example: 'Sao Paulo' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  city?: string;

  @ApiPropertyOptional({ example: 'SP' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  state?: string;
}
