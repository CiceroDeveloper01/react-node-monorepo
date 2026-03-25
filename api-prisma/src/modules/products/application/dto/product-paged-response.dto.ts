import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../../../shared/pagination/page-meta.dto';
import { ProductOutputDto } from './product-output.dto';

export class ProductPagedResponseDto {
  @ApiProperty({ type: [ProductOutputDto] })
  data!: ProductOutputDto[];

  @ApiProperty({ type: () => PageMetaDto })
  meta!: PageMetaDto;
}
