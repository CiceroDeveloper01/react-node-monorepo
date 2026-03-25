import { SupplierProduct } from '../supplier-product.entity';

describe('SupplierProduct Entity', () => {
  it('createNew should be valid', () => {
    const draft = SupplierProduct.createNew({
      supplierId: '00000000-0000-4000-8000-000000000001',
      productId: '00000000-0000-4000-8000-000000000010',
      cost: 12.5,
      leadTimeDays: 2,
      minOrderQty: 5,
      supplierSku: ' SKU-1 ',
      isPreferred: false,
    });

    expect(draft.cost).toBe(12.5);
    expect(draft.supplierSku).toBe('SKU-1');
  });

  it('should throw when cost is invalid', () => {
    expect(() =>
      SupplierProduct.createNew({
        supplierId: '00000000-0000-4000-8000-000000000001',
        productId: '00000000-0000-4000-8000-000000000010',
        cost: 0,
      }),
    ).toThrow('cost must be greater than zero');
  });

  it('should throw when leadTimeDays is invalid', () => {
    expect(() =>
      SupplierProduct.createNew({
        supplierId: '00000000-0000-4000-8000-000000000001',
        productId: '00000000-0000-4000-8000-000000000010',
        cost: 10,
        leadTimeDays: -1,
      }),
    ).toThrow('leadTimeDays must be greater or equal to zero');
  });

  it('should throw when minOrderQty is invalid', () => {
    expect(() =>
      SupplierProduct.createNew({
        supplierId: '00000000-0000-4000-8000-000000000001',
        productId: '00000000-0000-4000-8000-000000000010',
        cost: 10,
        minOrderQty: 0,
      }),
    ).toThrow('minOrderQty must be greater or equal to one');
  });

  it('markAsPreferred should mark entity as preferred', () => {
    const now = new Date();
    const entity = SupplierProduct.rehydrate({
      supplierId: '00000000-0000-4000-8000-000000000001',
      productId: '00000000-0000-4000-8000-000000000010',
      cost: 10,
      isPreferred: false,
      createdAt: now,
      updatedAt: now,
    });

    entity.markAsPreferred();
    expect(entity.isPreferred).toBe(true);
  });

  it('updateCommercialTerms should update fields', () => {
    const now = new Date();
    const entity = SupplierProduct.rehydrate({
      supplierId: '00000000-0000-4000-8000-000000000001',
      productId: '00000000-0000-4000-8000-000000000010',
      cost: 10,
      isPreferred: false,
      createdAt: now,
      updatedAt: now,
    });

    entity.updateCommercialTerms({
      cost: 20,
      leadTimeDays: 3,
      minOrderQty: 2,
      supplierSku: 'SUP-ABC',
      isPreferred: true,
    });

    expect(entity.cost).toBe(20);
    expect(entity.leadTimeDays).toBe(3);
    expect(entity.minOrderQty).toBe(2);
    expect(entity.supplierSku).toBe('SUP-ABC');
    expect(entity.isPreferred).toBe(true);
  });
});
