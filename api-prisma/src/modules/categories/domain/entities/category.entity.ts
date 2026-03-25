import { BaseEntity } from '../../../../shared/domain/events/entities/base.entity';

export class Category extends BaseEntity {
  public name!: string;

  private constructor(props: { id: string; name: string; createdAt: Date; updatedAt: Date }) {
    super({ id: props.id, createdAt: props.createdAt, updatedAt: props.updatedAt });
    this.name = props.name;
  }

  static createNew(props: { name: string }) {
    const name = props.name?.trim();
    if (!name || name.length < 2) throw new Error('Invalid category name');
    return { name };
  }

  static rehydrate(props: { id: string; name: string; createdAt: Date; updatedAt: Date }) {
    const name = props.name?.trim();
    if (!name || name.length < 2) throw new Error('Invalid category name');
    return new Category({ ...props, name });
  }

  rename(newName: string) {
    const name = newName?.trim();
    if (!name || name.length < 2) throw new Error('Invalid category name');
    this.name = name;
    // updatedAt is managed by the DB (@updatedAt). Do not set it here.
  }
}
