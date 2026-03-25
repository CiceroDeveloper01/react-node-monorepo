import { registerDecorator, ValidationOptions } from 'class-validator';
import { USER_ROLE_NAMES } from './user-role.constants';
import { isValidUserRoleName } from './user-role.utils';

export function IsUserRoleName(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isUserRoleName',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          return isValidUserRoleName(value);
        },
        defaultMessage() {
          return `role must be one of: ${USER_ROLE_NAMES.join(', ')}`;
        },
      },
    });
  };
}
