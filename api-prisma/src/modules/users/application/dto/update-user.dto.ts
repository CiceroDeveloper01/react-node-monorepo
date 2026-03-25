import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { UserRoleAssignmentDto } from './user-role-assignment.dto';
import { HasUniqueUserRoles } from '../validators/has-unique-user-roles.decorator';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'User Name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'user@company.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'new-password' })
  @IsOptional()
  @IsString()
  @MinLength(4)
  password?: string;

  @ApiPropertyOptional({ example: 'ACTIVE', enum: ['ACTIVE', 'INACTIVE'] })
  @IsOptional()
  @IsString()
  status?: 'ACTIVE' | 'INACTIVE';

  @ApiPropertyOptional({
    type: [UserRoleAssignmentDto],
    example: [
      {
        role: 'customer',
        permissions: ['read', 'update'],
      },
    ],
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @HasUniqueUserRoles()
  @ValidateNested({ each: true })
  @Type(() => UserRoleAssignmentDto)
  roles?: UserRoleAssignmentDto[];
}
