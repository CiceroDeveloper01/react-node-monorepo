import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../../../shared/pagination/page-meta.dto';
import { SupplierOutputDto } from './supplier-output.dto';

export class SupplierPagedResponseDto {
  @ApiProperty({ type: [SupplierOutputDto] })
  data!: SupplierOutputDto[];

  @ApiProperty({ type: () => PageMetaDto })
  meta!: PageMetaDto;
}
