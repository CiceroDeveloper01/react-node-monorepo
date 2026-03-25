import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SupplierAddressOutputDto } from './supplier-address-output.dto';

export class SupplierOutputDto {
  @ApiProperty({ example: 's1s2s3s4-0000-0000-0000-000000000000' })
  id!: string;

  @ApiProperty({ example: 'Fornecedor XPTO LTDA' })
  companyName!: string;

  @ApiProperty({ example: '11222333000181' })
  cnpj!: string;

  @ApiProperty({ example: 'contato@fornecedor.com' })
  email!: string;

  @ApiPropertyOptional({ example: 'https://fornecedor.com' })
  website?: string;

  @ApiProperty({ example: '11999998888' })
  phone!: string;

  @ApiProperty({ example: 'Maria Gestora' })
  accountManager!: string;

  @ApiProperty({ type: [SupplierAddressOutputDto] })
  addresses!: SupplierAddressOutputDto[];

  @ApiProperty({
    type: 'array',
    items: { type: 'object', properties: { paymentTermId: { type: 'string', format: 'uuid' } } },
  })
  supplierPaymentTerms!: { paymentTermId: string }[];

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}
