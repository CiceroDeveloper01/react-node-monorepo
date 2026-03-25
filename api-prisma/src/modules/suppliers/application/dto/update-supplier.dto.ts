import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';
import { UpdateSupplierAddressDto } from './update-supplier-address.dto';

export class UpdateSupplierDto {
  @ApiPropertyOptional({ example: 'Fornecedor XPTO LTDA' })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiPropertyOptional({ example: '11.222.333/0001-81' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/)
  cnpj?: string;

  @ApiPropertyOptional({ example: 'contato@fornecedor.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'https://fornecedor.com' })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional({ example: '11999998888' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{10,11}$/)
  phone?: string;

  @ApiPropertyOptional({ example: 'Maria Gestora' })
  @IsOptional()
  @IsString()
  accountManager?: string;

  @ApiPropertyOptional({ type: [UpdateSupplierAddressDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateSupplierAddressDto)
  addresses?: UpdateSupplierAddressDto[];

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'object', properties: { paymentTermId: { type: 'string', format: 'uuid' } } },
  })
  @IsOptional()
  @IsArray()
  supplierPaymentTerms?: { paymentTermId: string }[];
}
