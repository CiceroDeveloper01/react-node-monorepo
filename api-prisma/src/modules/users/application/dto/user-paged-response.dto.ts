import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from '../../../../shared/pagination/page-meta.dto';
import { UserOutputDto } from './user-output.dto';

export class UserPagedResponseDto {
  @ApiProperty({ type: [UserOutputDto] })
  data!: UserOutputDto[];

  @ApiProperty({ type: PageMetaDto })
  meta!: PageMetaDto;
}
