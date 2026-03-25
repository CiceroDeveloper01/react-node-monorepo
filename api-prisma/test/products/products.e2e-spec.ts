import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { ProductsModule } from '../../src/modules/products/products.module';
import type { CategoryReadRepositoryPort } from '../../src/modules/products/application/ports/category-read-repository.port';
import type { ProductRepositoryPort, ProductWithCategory } from '../../src/modules/products/application/ports/product-repository.port';
import { TOKENS } from '../../src/shared/tokens/tokens';

function entity(id: string, name: string, categoryId: string, categoryName = 'Computadores') {
  const now = new Date();
  return {
    id,
    name,
    categoryId,
    categoryName,
    createdAt: now,
    updatedAt: now,
  } as ProductWithCategory;
}

describe('Products (e2e)', () => {
  let app: INestApplication;
  let repo: jest.Mocked<ProductRepositoryPort>;
  let categoryReadRepo: jest.Mocked<CategoryReadRepositoryPort>;

  const productId = '00000000-0000-4000-8000-000000000010';
  const categoryId = '00000000-0000-4000-8000-000000000100';

  beforeEach(async () => {
    repo = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByName: jest.fn(),
    } as any;

    categoryReadRepo = {
      exists: jest.fn().mockResolvedValue(true),
    };

    const moduleRef = await Test.createTestingModule({
      imports: [ProductsModule],
    })
      .overrideProvider(TOKENS.PRODUCTS_REPOSITORY)
      .useValue(repo)
      .overrideProvider(TOKENS.CATEGORY_READ_REPOSITORY)
      .useValue(categoryReadRepo)
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /v1/products', async () => {
    repo.create.mockResolvedValue(entity(productId, 'Teclado Gamer', categoryId));

    const res = await request(app.getHttpServer())
      .post('/v1/products')
      .send({ name: 'Teclado Gamer', categoryId })
      .expect(201);

    expect(res.body.name).toBe('Teclado Gamer');
    expect(res.body.category.categoryId).toBe(categoryId);
    expect(res.body.categoryId).toBeUndefined();
  });

  it('GET /v1/products', async () => {
    repo.findAll.mockResolvedValue({
      data: [entity(productId, 'Teclado Gamer', categoryId)],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    } as any);

    const res = await request(app.getHttpServer()).get('/v1/products').expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].category.name).toBe('Computadores');
    expect(res.body.data[0].categoryId).toBeUndefined();
  });

  it('GET /v1/products/:id', async () => {
    repo.findById.mockResolvedValue(entity(productId, 'Teclado Gamer', categoryId));

    const res = await request(app.getHttpServer()).get(`/v1/products/${productId}`).expect(200);
    expect(res.body.id).toBe(productId);
    expect(res.body.category.categoryId).toBe(categoryId);
    expect(res.body.categoryId).toBeUndefined();
  });

  it('PUT /v1/products/:id', async () => {
    repo.findById.mockResolvedValue(entity(productId, 'Teclado Gamer', categoryId));
    repo.update.mockResolvedValue(entity(productId, 'Mouse Gamer', categoryId));

    const res = await request(app.getHttpServer())
      .put(`/v1/products/${productId}`)
      .send({ name: 'Mouse Gamer' })
      .expect(200);

    expect(res.body.name).toBe('Mouse Gamer');
    expect(res.body.category.categoryId).toBe(categoryId);
  });

  it('DELETE /v1/products/:id', async () => {
    repo.findById.mockResolvedValue(entity(productId, 'Teclado Gamer', categoryId));
    repo.delete.mockResolvedValue(entity(productId, 'Teclado Gamer', categoryId));

    const res = await request(app.getHttpServer()).delete(`/v1/products/${productId}`).expect(200);
    expect(res.body.id).toBe(productId);
    expect(res.body.category.categoryId).toBe(categoryId);
  });

  it('should return 400 for invalid UUID', async () => {
    await request(app.getHttpServer()).get('/v1/products/not-a-uuid').expect(400);
  });

  it('should return error when categoryId does not exist', async () => {
    categoryReadRepo.exists.mockResolvedValue(false);

    await request(app.getHttpServer())
      .post('/v1/products')
      .send({ name: 'Teclado Gamer', categoryId })
      .expect(400);
  });
});
