import { BaseEntity } from '../../../../shared/domain/events/entities/base.entity';

export class SupplierProduct extends BaseEntity {
  public supplierId!: string;
  public productId!: string;
  public cost!: number;
  public leadTimeDays?: number;
  public minOrderQty?: number;
  public supplierSku?: string;
  public isPreferred!: boolean;
  public productName?: string;

  private constructor(props: {
    supplierId: string;
    productId: string;
    cost: number;
    leadTimeDays?: number;
    minOrderQty?: number;
    supplierSku?: string;
    isPreferred: boolean;
    productName?: string;
    createdAt: Date;
    updatedAt: Date;
  }) {
    super({
      id: `${props.supplierId}:${props.productId}`,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    });

    this.supplierId = props.supplierId;
    this.productId = props.productId;
    this.cost = props.cost;
    this.leadTimeDays = props.leadTimeDays;
    this.minOrderQty = props.minOrderQty;
    this.supplierSku = props.supplierSku;
    this.isPreferred = props.isPreferred;
    this.productName = props.productName;
  }

  static createNew(props: {
    supplierId: string;
    productId: string;
    cost: number;
    leadTimeDays?: number;
    minOrderQty?: number;
    supplierSku?: string;
    isPreferred?: boolean;
  }) {
    const supplierId = props.supplierId?.trim();
    const productId = props.productId?.trim();

    if (!supplierId) throw new Error('supplierId is required');
    if (!productId) throw new Error('productId is required');

    const cost = Number(props.cost);
    if (!Number.isFinite(cost) || cost <= 0) {
      throw new Error('cost must be greater than zero');
    }

    if (props.leadTimeDays !== undefined) {
      const leadTime = Number(props.leadTimeDays);
      if (!Number.isInteger(leadTime) || leadTime < 0) {
        throw new Error('leadTimeDays must be greater or equal to zero');
      }
    }

    if (props.minOrderQty !== undefined) {
      const minOrderQty = Number(props.minOrderQty);
      if (!Number.isInteger(minOrderQty) || minOrderQty < 1) {
        throw new Error('minOrderQty must be greater or equal to one');
      }
    }

    const supplierSku = props.supplierSku?.trim();
    if (supplierSku && supplierSku.length > 80) {
      throw new Error('supplierSku is too long');
    }

    return {
      supplierId,
      productId,
      cost,
      leadTimeDays: props.leadTimeDays,
      minOrderQty: props.minOrderQty,
      supplierSku,
      isPreferred: Boolean(props.isPreferred),
    };
  }

  static rehydrate(props: {
    supplierId: string;
    productId: string;
    cost: number;
    leadTimeDays?: number | null;
    minOrderQty?: number | null;
    supplierSku?: string | null;
    isPreferred: boolean;
    productName?: string;
    createdAt: Date;
    updatedAt: Date;
  }) {
    const validated = SupplierProduct.createNew({
      supplierId: props.supplierId,
      productId: props.productId,
      cost: props.cost,
      leadTimeDays: props.leadTimeDays ?? undefined,
      minOrderQty: props.minOrderQty ?? undefined,
      supplierSku: props.supplierSku ?? undefined,
      isPreferred: props.isPreferred,
    });

    return new SupplierProduct({
      ...validated,
      productName: props.productName,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    });
  }

  updateCommercialTerms(props: {
    cost?: number;
    leadTimeDays?: number;
    minOrderQty?: number;
    supplierSku?: string;
    isPreferred?: boolean;
  }) {
    const next = SupplierProduct.createNew({
      supplierId: this.supplierId,
      productId: this.productId,
      cost: props.cost ?? this.cost,
      leadTimeDays: props.leadTimeDays ?? this.leadTimeDays,
      minOrderQty: props.minOrderQty ?? this.minOrderQty,
      supplierSku: props.supplierSku ?? this.supplierSku,
      isPreferred: props.isPreferred ?? this.isPreferred,
    });

    this.cost = next.cost;
    this.leadTimeDays = next.leadTimeDays;
    this.minOrderQty = next.minOrderQty;
    this.supplierSku = next.supplierSku;
    this.isPreferred = next.isPreferred;
  }

  markAsPreferred() {
    this.isPreferred = true;
  }
}
