import { registerDecorator, ValidationOptions } from 'class-validator';
import { USER_PERMISSION_ACTIONS } from './user-role.constants';

export function HasValidUserPermissions(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'hasValidUserPermissions',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          if (value === undefined || value === null) {
            return true;
          }

          return (
            Array.isArray(value) &&
            value.every(
              (item) =>
                typeof item === 'string' &&
                USER_PERMISSION_ACTIONS.includes(item as (typeof USER_PERMISSION_ACTIONS)[number]),
            )
          );
        },
        defaultMessage() {
          return `permissions must contain only: ${USER_PERMISSION_ACTIONS.join(', ')}`;
        },
      },
    });
  };
}
