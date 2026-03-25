import { Category } from '../category.entity';

describe('Category Entity', () => {
  describe('createNew', () => {
    it('should normalize and validate name', () => {
      const draft = Category.createNew({ name: '  Eletrônicos  ' });
      expect(draft.name).toBe('Eletrônicos');
    });

    it('should throw if name is empty', () => {
      expect(() => Category.createNew({ name: '   ' })).toThrow('Invalid category name');
    });

    it('should throw if name too short', () => {
      expect(() => Category.createNew({ name: 'a' })).toThrow('Invalid category name');
    });
  });

  describe('rehydrate', () => {
    it('should rehydrate a valid entity', () => {
      const now = new Date();
      const entity = Category.rehydrate({
        id: '00000000-0000-4000-8000-000000000000',
        name: 'Categoria',
        createdAt: now,
        updatedAt: now,
      });

      expect(entity.id).toBe('00000000-0000-4000-8000-000000000000');
      expect(entity.name).toBe('Categoria');
      expect(entity.createdAt).toBe(now);
      expect(entity.updatedAt).toBe(now);
    });

    it('should throw if rehydrated with invalid name', () => {
      const now = new Date();
      expect(() =>
        Category.rehydrate({
          id: '00000000-0000-4000-8000-000000000000',
          name: ' ',
          createdAt: now,
          updatedAt: now,
        }),
      ).toThrow('Invalid category name');
    });
  });

  describe('rename', () => {
    it('should rename and normalize', () => {
      const now = new Date();
      const entity = Category.rehydrate({
        id: '00000000-0000-4000-8000-000000000000',
        name: 'Antiga',
        createdAt: now,
        updatedAt: now,
      });

      entity.rename('  Nova  ');
      expect(entity.name).toBe('Nova');
    });

    it('should throw if rename invalid', () => {
      const now = new Date();
      const entity = Category.rehydrate({
        id: '00000000-0000-4000-8000-000000000000',
        name: 'Ok',
        createdAt: now,
        updatedAt: now,
      });

      expect(() => entity.rename(' ')).toThrow('Invalid category name');
    });
  });
});