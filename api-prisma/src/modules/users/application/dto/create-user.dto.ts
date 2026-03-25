import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { UserRoleAssignmentDto } from './user-role-assignment.dto';
import { HasUniqueUserRoles } from '../validators/has-unique-user-roles.decorator';

export class CreateUserDto {
  @ApiProperty({ example: 'User Name' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'user@company.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'strong-password' })
  @IsString()
  @MinLength(4)
  password!: string;

  @ApiProperty({
    type: [UserRoleAssignmentDto],
    example: [
      {
        role: 'customer',
        permissions: ['create', 'read', 'update'],
      },
    ],
  })
  @IsArray()
  @ArrayMinSize(1)
  @HasUniqueUserRoles()
  @ValidateNested({ each: true })
  @Type(() => UserRoleAssignmentDto)
  roles!: UserRoleAssignmentDto[];
}
