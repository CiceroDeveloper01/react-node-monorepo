import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../../../shared/pagination/page-meta.dto';
import { CategoryOutput } from './category-output.dto';

export class CategoryPagedResponseDto {
  @ApiProperty({ type: [CategoryOutput] })
  data!: CategoryOutput[];

  @ApiProperty({ type: () => PageMetaDto })
  meta!: PageMetaDto;
}