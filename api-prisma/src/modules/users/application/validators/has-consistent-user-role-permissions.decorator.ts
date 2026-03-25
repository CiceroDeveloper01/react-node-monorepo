import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';

type UserRoleAssignmentLike = {
  role?: string;
  permissions?: string[];
};

export function HasConsistentUserRolePermissions(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'hasConsistentUserRolePermissions',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown, args: ValidationArguments) {
          const assignment = args.object as UserRoleAssignmentLike;

          if (assignment.role === 'admin') {
            return value === undefined || (Array.isArray(value) && value.length >= 0);
          }

          return Array.isArray(value) && value.length > 0;
        },
        defaultMessage(args: ValidationArguments) {
          const assignment = args.object as UserRoleAssignmentLike;
          if (assignment.role === 'admin') {
            return 'admin permissions are optional';
          }

          return `${args.property} must contain at least one permission for non-admin roles`;
        },
      },
    });
  };
}
