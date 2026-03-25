import { ApiProperty } from '@nestjs/swagger';
import { UserRoleOutputDto } from './user-role-output.dto';

export class UserOutputDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty({ enum: ['ACTIVE', 'INACTIVE'] })
  status!: string;

  @ApiProperty({ type: [UserRoleOutputDto] })
  roles!: UserRoleOutputDto[];

  @ApiProperty({ type: [String] })
  permissions!: string[];

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
