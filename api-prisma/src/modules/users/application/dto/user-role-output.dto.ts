import { ApiProperty } from '@nestjs/swagger';

export class UserRoleOutputDto {
  @ApiProperty({ example: 'customer' })
  role!: string;

  @ApiProperty({ type: [String], example: ['create', 'read', 'update'] })
  permissions!: string[];
}
