import { ApiProperty } from '@nestjs/swagger';
import { CustomerAddressOutputDto } from './customer-address-output.dto';

export class CustomerOutputDto {
  @ApiProperty({ example: 'c1a2b3d4-0000-0000-0000-000000000000' })
  id!: string;

  @ApiProperty({ example: 'Joao da Silva' })
  name!: string;

  @ApiProperty({ example: 'joao@email.com' })
  email!: string;

  @ApiProperty({ example: '52998224725' })
  cpf!: string;

  @ApiProperty({ example: '11999998888' })
  phone!: string;

  @ApiProperty({ type: String, format: 'date-time' })
  birthDate!: Date;

  @ApiProperty({ type: [CustomerAddressOutputDto] })
  addresses!: CustomerAddressOutputDto[];

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}
