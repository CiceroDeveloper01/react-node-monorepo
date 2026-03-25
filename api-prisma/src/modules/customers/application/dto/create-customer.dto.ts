import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';
import { CreateCustomerAddressDto } from './create-customer-address.dto';

export class CreateCustomerDto {
  @ApiProperty({ example: 'Joao da Silva' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'joao@email.com' })
  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '529.982.247-25' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/)
  cpf!: string;

  @ApiProperty({ example: '11999998888' })
  @IsString()
  @Matches(/^\d{10,11}$/)
  phone!: string;

  @ApiProperty({ example: '1990-01-01' })
  @IsDateString()
  birthDate!: string;

  @ApiProperty({ type: [CreateCustomerAddressDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateCustomerAddressDto)
  addresses!: CreateCustomerAddressDto[];
}
