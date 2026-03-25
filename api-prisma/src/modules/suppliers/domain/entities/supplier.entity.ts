import { BaseEntity } from '../../../../shared/domain/events/entities/base.entity';
import { Cnpj } from '../../../../shared/kernel/value-objects/cnpj.vo';
import { Email } from '../../../../shared/kernel/value-objects/email.vo';
import { Phone } from '../../../../shared/kernel/value-objects/phone.vo';
import { Website } from '../../../../shared/kernel/value-objects/website.vo';
import { Address } from '../../../customers/domain/entities/address.entity';

export class Supplier extends BaseEntity {
  public companyName!: string;
  public cnpj!: Cnpj;
  public email!: Email;
  public website?: Website;
  public phone!: Phone;
  public accountManager!: string;
  public addresses!: Address[];
  public supplierPaymentTerms!: { paymentTermId: string }[];

  private constructor(props: {
    id: string;
    companyName: string;
    cnpj: Cnpj;
    email: Email;
    website?: Website;
    phone: Phone;
    accountManager: string;
    addresses: Address[];
    supplierPaymentTerms: { paymentTermId: string }[];
    createdAt: Date;
    updatedAt: Date;
  }) {
    super({ id: props.id, createdAt: props.createdAt, updatedAt: props.updatedAt });
    this.companyName = props.companyName;
    this.cnpj = props.cnpj;
    this.email = props.email;
    this.website = props.website;
    this.phone = props.phone;
    this.accountManager = props.accountManager;
    this.addresses = props.addresses;
    this.supplierPaymentTerms = props.supplierPaymentTerms;
  }

  static createNew(props: {
    companyName: string;
    cnpj: string;
    email: string;
    website?: string;
    phone: string;
    accountManager: string;
  }) {
    const companyName = props.companyName?.trim();
    const accountManager = props.accountManager?.trim();

    if (!companyName || companyName.length < 2) throw new Error('Invalid supplier companyName');
    if (!accountManager || accountManager.length < 2) {
      throw new Error('Invalid supplier accountManager');
    }

    return {
      companyName,
      cnpj: Cnpj.create(props.cnpj),
      email: Email.create(props.email),
      website: Website.create(props.website),
      phone: Phone.create(props.phone)!,
      accountManager,
    };
  }

  static rehydrate(props: {
    id: string;
    companyName: string;
    cnpj: string;
    email: string;
    website?: string | null;
    phone: string;
    accountManager: string;
    addresses: Address[];
    supplierPaymentTerms: { paymentTermId: string }[];
    createdAt: Date;
    updatedAt: Date;
  }) {
    const base = Supplier.createNew({
      companyName: props.companyName,
      cnpj: props.cnpj,
      email: props.email,
      website: props.website ?? undefined,
      phone: props.phone,
      accountManager: props.accountManager,
    });

    return new Supplier({
      id: props.id,
      ...base,
      addresses: props.addresses,
      supplierPaymentTerms: props.supplierPaymentTerms,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    });
  }

  update(props: {
    companyName?: string;
    cnpj?: string;
    email?: string;
    website?: string;
    phone?: string;
    accountManager?: string;
  }) {
    if (props.companyName !== undefined) {
      const companyName = props.companyName.trim();
      if (!companyName || companyName.length < 2) throw new Error('Invalid supplier companyName');
      this.companyName = companyName;
    }

    if (props.cnpj !== undefined) {
      this.cnpj = Cnpj.create(props.cnpj);
    }

    if (props.email !== undefined) {
      this.email = Email.create(props.email);
    }

    if (props.website !== undefined) {
      this.website = Website.create(props.website);
    }

    if (props.phone !== undefined) {
      this.phone = Phone.create(props.phone)!;
    }

    if (props.accountManager !== undefined) {
      const accountManager = props.accountManager.trim();
      if (!accountManager || accountManager.length < 2) {
        throw new Error('Invalid supplier accountManager');
      }
      this.accountManager = accountManager;
    }
  }
}
