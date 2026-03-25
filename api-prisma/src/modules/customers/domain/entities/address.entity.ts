import { BaseEntity } from '../../../../shared/domain/events/entities/base.entity';

export type AddressOrigin = 'CUSTOMER' | 'SUPPLIER';

export class Address extends BaseEntity {
  public zipCode!: string;
  public street!: string;
  public number!: string;
  public complement?: string;
  public district!: string;
  public city!: string;
  public state!: string;
  public origin!: AddressOrigin;
  public personId?: string;

  private constructor(props: {
    id: string;
    zipCode: string;
    street: string;
    number: string;
    complement?: string;
    district: string;
    city: string;
    state: string;
    origin: AddressOrigin;
    personId?: string;
    createdAt: Date;
    updatedAt: Date;
  }) {
    super({ id: props.id, createdAt: props.createdAt, updatedAt: props.updatedAt });
    this.zipCode = props.zipCode;
    this.street = props.street;
    this.number = props.number;
    this.complement = props.complement;
    this.district = props.district;
    this.city = props.city;
    this.state = props.state;
    this.origin = props.origin;
    this.personId = props.personId;
  }

  static createNew(props: {
    zipCode: string;
    street: string;
    number: string;
    complement?: string;
    district: string;
    city: string;
    state: string;
    origin: AddressOrigin;
    personId?: string;
  }) {
    const zipCode = props.zipCode.replace(/\D/g, '');
    const street = props.street.trim();
    const number = props.number.trim();
    const district = props.district.trim();
    const city = props.city.trim();
    const state = props.state.trim();

    if (!/^\d{8}$/.test(zipCode)) throw new Error('Invalid zip code');
    if (!street) throw new Error('Invalid street');
    if (!number) throw new Error('Invalid number');
    if (!district) throw new Error('Invalid district');
    if (!city) throw new Error('Invalid city');
    if (!state) throw new Error('Invalid state');

    return {
      zipCode,
      street,
      number,
      complement: props.complement?.trim() || undefined,
      district,
      city,
      state,
      origin: props.origin,
      personId: props.personId,
    };
  }

  static rehydrate(props: {
    id: string;
    zipCode: string;
    street: string;
    number: string;
    complement?: string | null;
    district: string;
    city: string;
    state: string;
    origin: AddressOrigin;
    personId?: string | null;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return new Address({
      id: props.id,
      zipCode: props.zipCode,
      street: props.street,
      number: props.number,
      complement: props.complement ?? undefined,
      district: props.district,
      city: props.city,
      state: props.state,
      origin: props.origin,
      personId: props.personId ?? undefined,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    });
  }
}
