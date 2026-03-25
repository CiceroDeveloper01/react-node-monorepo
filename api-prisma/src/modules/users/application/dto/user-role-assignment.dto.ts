import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { ArrayUnique, IsArray, IsDefined, IsString, ValidateIf } from 'class-validator';
import { HasConsistentUserRolePermissions } from '../validators/has-consistent-user-role-permissions.decorator';
import { HasValidUserPermissions } from '../validators/has-valid-user-permissions.decorator';
import { IsUserRoleName } from '../validators/is-user-role-name.decorator';
import { normalizeUserPermissionActions, normalizeUserRoleName } from '../validators/user-role.utils';

export class UserRoleAssignmentDto {
  @ApiProperty({ example: 'customer' })
  @Transform(({ value }) => normalizeUserRoleName(value))
  @IsDefined()
  @IsString()
  @IsUserRoleName()
  role!: string;

  @ApiPropertyOptional({
    example: ['create', 'read', 'update'],
    type: [String],
  })
  @Transform(({ value }) => normalizeUserPermissionActions(value))
  @ValidateIf((object: UserRoleAssignmentDto) => object.role !== 'admin' || object.permissions !== undefined)
  @HasValidUserPermissions()
  @HasConsistentUserRolePermissions()
  @IsArray()
  @ArrayUnique()
  permissions?: string[];
}
