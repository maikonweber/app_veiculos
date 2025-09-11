import { ValidatorConstraint, ValidatorConstraintInterface, ValidationArguments, Validate } from 'class-validator';

@ValidatorConstraint({ name: 'matchPasswords', async: false })
export class MatchPasswords implements ValidatorConstraintInterface {
  validate(re_password: string, args: ValidationArguments) {
    const object = args.object as any;
    return object.password === re_password;
  }

  defaultMessage(args: ValidationArguments) {
    return 'As senhas não coincidem';
  }
}