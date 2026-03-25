import { BaseEntity } from '../../../../shared/domain/events/entities/base.entity';

export type PaymentInstallment = { condition: string };

export class PaymentTerm extends BaseEntity {
  public name!: string;
  public installments!: PaymentInstallment[];
  public active!: boolean;

  private constructor(props: {
    id: string;
    name: string;
    installments: PaymentInstallment[];
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
  }) {
    super({ id: props.id, createdAt: props.createdAt, updatedAt: props.updatedAt });
    this.name = props.name;
    this.installments = props.installments;
    this.active = props.active;
  }

  static rehydrate(props: {
    id: string;
    name: string;
    installments: PaymentInstallment[];
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return new PaymentTerm(props);
  }
}
