import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';

type UserRoleAssignmentLike = {
  role?: string;
};

export function HasUniqueUserRoles(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'hasUniqueUserRoles',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          if (!Array.isArray(value)) {
            return false;
          }

          const roles = value
            .map((item) =>
              item && typeof item === 'object' ? (item as UserRoleAssignmentLike).role : undefined,
            )
            .filter((role): role is string => typeof role === 'string');

          return new Set(roles).size === roles.length;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must not contain duplicate roles`;
        },
      },
    });
  };
}
