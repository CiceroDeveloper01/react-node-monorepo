import { BaseEntity } from '../../../../shared/domain/events/entities/base.entity';
import { Cpf } from '../../../../shared/kernel/value-objects/cpf.vo';
import { Email } from '../../../../shared/kernel/value-objects/email.vo';
import { Phone } from '../../../../shared/kernel/value-objects/phone.vo';
import { Address } from './address.entity';
import { BirthDate } from '../value-objects/birth-date.vo';

export class Customer extends BaseEntity {
  public name!: string;
  public cpf!: Cpf;
  public email!: Email;
  public phone?: Phone;
  public birthDate!: BirthDate;
  public addresses!: Address[];

  private constructor(props: {
    id: string;
    name: string;
    cpf: Cpf;
    email: Email;
    phone?: Phone;
    birthDate: BirthDate;
    addresses: Address[];
    createdAt: Date;
    updatedAt: Date;
  }) {
    super({ id: props.id, createdAt: props.createdAt, updatedAt: props.updatedAt });
    this.name = props.name;
    this.cpf = props.cpf;
    this.email = props.email;
    this.phone = props.phone;
    this.birthDate = props.birthDate;
    this.addresses = props.addresses;
  }

  static createNew(props: {
    name: string;
    cpf: string;
    email: string;
    phone?: string;
    birthDate: Date | string;
  }) {
    const name = props.name?.trim();
    if (!name || name.length < 2) throw new Error('Invalid customer name');

    return {
      name,
      cpf: Cpf.create(props.cpf),
      email: Email.create(props.email),
      phone: Phone.create(props.phone),
      birthDate: BirthDate.create(props.birthDate),
    };
  }

  static rehydrate(props: {
    id: string;
    name: string;
    cpf: string;
    email: string;
    phone?: string | null;
    birthDate: Date | string;
    addresses: Address[];
    createdAt: Date;
    updatedAt: Date;
  }) {
    const name = props.name?.trim();
    if (!name || name.length < 2) throw new Error('Invalid customer name');

    return new Customer({
      id: props.id,
      name,
      cpf: Cpf.create(props.cpf),
      email: Email.create(props.email),
      phone: Phone.create(props.phone),
      birthDate: BirthDate.create(props.birthDate),
      addresses: props.addresses,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    });
  }

  rename(newName: string) {
    const name = newName?.trim();
    if (!name || name.length < 2) throw new Error('Invalid customer name');
    this.name = name;
  }

  changeCpf(newCpf: string) {
    this.cpf = Cpf.create(newCpf);
  }

  update(props: {
    name?: string;
    cpf?: string;
    email?: string;
    phone?: string;
    birthDate?: Date | string;
  }) {
    if (props.name !== undefined) {
      this.rename(props.name);
    }

    if (props.cpf !== undefined) {
      this.changeCpf(props.cpf);
    }

    if (props.email !== undefined) {
      this.email = Email.create(props.email);
    }

    if (props.phone !== undefined) {
      this.phone = Phone.create(props.phone);
    }

    if (props.birthDate !== undefined) {
      this.birthDate = BirthDate.create(props.birthDate);
    }
  }
}
