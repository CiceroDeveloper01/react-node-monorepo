import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';
import { CreateSupplierAddressDto } from './create-supplier-address.dto';

export class CreateSupplierDto {
  @ApiProperty({ example: 'Fornecedor XPTO LTDA' })
  @IsString()
  @IsNotEmpty()
  companyName!: string;

  @ApiProperty({ example: '11222333000181' })
  @IsString()
  @Matches(/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/)
  cnpj!: string;

  @ApiProperty({ example: 'contato@fornecedor.com' })
  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @ApiPropertyOptional({ example: 'https://fornecedor.com' })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiProperty({ example: '11999998888' })
  @IsString()
  @Matches(/^\d{10,11}$/)
  phone!: string;

  @ApiProperty({ example: 'Maria Gestora' })
  @IsString()
  @IsNotEmpty()
  accountManager!: string;

  @ApiPropertyOptional({ type: [CreateSupplierAddressDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSupplierAddressDto)
  addresses?: CreateSupplierAddressDto[];

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'object', properties: { paymentTermId: { type: 'string', format: 'uuid' } } },
  })
  @IsOptional()
  @IsArray()
  supplierPaymentTerms?: { paymentTermId: string }[];
}
