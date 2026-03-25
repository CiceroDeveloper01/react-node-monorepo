import { BaseEntity } from '../../../../shared/domain/events/entities/base.entity';

export class Product extends BaseEntity {
  public name!: string;
  public categoryId!: string;

  private constructor(props: {
    id: string;
    name: string;
    categoryId: string;
    createdAt: Date;
    updatedAt: Date;
  }) {
    super({ id: props.id, createdAt: props.createdAt, updatedAt: props.updatedAt });
    this.name = props.name;
    this.categoryId = props.categoryId;
  }

  static createNew(props: { name: string; categoryId: string }) {
    const name = props.name?.trim();
    const categoryId = props.categoryId?.trim();

    if (!name || name.length < 2) throw new Error('Invalid product name');
    if (!categoryId) throw new Error('Invalid product categoryId');

    return {
      name,
      categoryId,
    };
  }

  static rehydrate(props: {
    id: string;
    name: string;
    categoryId: string;
    createdAt: Date;
    updatedAt: Date;
  }) {
    const validated = Product.createNew({ name: props.name, categoryId: props.categoryId });

    return new Product({
      id: props.id,
      ...validated,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    });
  }

  rename(name: string) {
    const normalized = name?.trim();
    if (!normalized || normalized.length < 2) throw new Error('Invalid product name');
    this.name = normalized;
  }

  changeCategory(categoryId: string) {
    const normalized = categoryId?.trim();
    if (!normalized) throw new Error('Invalid product categoryId');
    this.categoryId = normalized;
  }
}
