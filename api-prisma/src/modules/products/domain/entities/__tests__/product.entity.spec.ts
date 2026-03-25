import { Product } from '../product.entity';

describe('Product Entity', () => {
  it('createNew should be valid', () => {
    const draft = Product.createNew({
      name: '  Teclado Gamer  ',
      categoryId: '00000000-0000-4000-8000-000000000100',
    });

    expect(draft.name).toBe('Teclado Gamer');
    expect(draft.categoryId).toBe('00000000-0000-4000-8000-000000000100');
  });

  it('should throw when name is invalid', () => {
    expect(() => Product.createNew({ name: ' ', categoryId: 'c1' })).toThrow('Invalid product name');
  });

  it('should throw when categoryId is invalid', () => {
    expect(() => Product.createNew({ name: 'Teclado', categoryId: ' ' })).toThrow(
      'Invalid product categoryId',
    );
  });

  it('rename should update name', () => {
    const now = new Date();
    const entity = Product.rehydrate({
      id: '00000000-0000-4000-8000-000000000010',
      name: 'Teclado',
      categoryId: '00000000-0000-4000-8000-000000000100',
      createdAt: now,
      updatedAt: now,
    });

    entity.rename('  Mouse Gamer  ');
    expect(entity.name).toBe('Mouse Gamer');
  });

  it('changeCategory should update categoryId', () => {
    const now = new Date();
    const entity = Product.rehydrate({
      id: '00000000-0000-4000-8000-000000000010',
      name: 'Teclado',
      categoryId: '00000000-0000-4000-8000-000000000100',
      createdAt: now,
      updatedAt: now,
    });

    entity.changeCategory('00000000-0000-4000-8000-000000000200');
    expect(entity.categoryId).toBe('00000000-0000-4000-8000-000000000200');
  });

  it('rehydrate should keep values', () => {
    const now = new Date();
    const entity = Product.rehydrate({
      id: '00000000-0000-4000-8000-000000000010',
      name: 'Teclado',
      categoryId: '00000000-0000-4000-8000-000000000100',
      createdAt: now,
      updatedAt: now,
    });

    expect(entity.id).toBe('00000000-0000-4000-8000-000000000010');
    expect(entity.name).toBe('Teclado');
  });
});
