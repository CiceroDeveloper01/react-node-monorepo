import { ProductOutputMapper } from './product-output.mapper';
import type { ProductWithCategory } from '../ports/product-repository.port';

describe('ProductOutputMapper', () => {
  const mapper = new ProductOutputMapper();

  it('should map item with nested category', () => {
    const row: ProductWithCategory = {
      id: '00000000-0000-4000-8000-000000000010',
      name: 'Notebook',
      categoryId: '00000000-0000-4000-8000-000000000100',
      categoryName: 'Computadores',
      createdAt: new Date('2026-03-07T00:06:41.085Z'),
      updatedAt: new Date('2026-03-07T00:06:41.085Z'),
    };

    const out = mapper.toOutput(row);

    expect(out.category.categoryId).toBe('00000000-0000-4000-8000-000000000100');
    expect(out.category.name).toBe('Computadores');
    expect((out as any).categoryId).toBeUndefined();
  });

  it('should map list', () => {
    const rows: ProductWithCategory[] = [
      {
        id: '00000000-0000-4000-8000-000000000010',
        name: 'Notebook',
        categoryId: '00000000-0000-4000-8000-000000000100',
        categoryName: 'Computadores',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const out = mapper.toOutputList(rows);
    expect(out).toHaveLength(1);
    expect(out[0].category.name).toBe('Computadores');
  });
});
