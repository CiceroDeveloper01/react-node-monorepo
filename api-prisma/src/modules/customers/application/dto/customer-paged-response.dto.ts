import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../../../shared/pagination/page-meta.dto';
import { CustomerOutputDto } from './customer-output.dto';

export class CustomerPagedResponseDto {
  @ApiProperty({ type: [CustomerOutputDto] })
  data!: CustomerOutputDto[];

  @ApiProperty({ type: () => PageMetaDto })
  meta!: PageMetaDto;
}
