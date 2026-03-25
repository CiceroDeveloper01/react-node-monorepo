import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CategoriesModule } from '../../src/modules/categories/categories.module';
import { TOKENS } from '../../src/shared/tokens/tokens';
import { CategoryRepositoryPort } from '../../src/modules/categories/application/ports/category-repository.port';
import { Category } from '../../src/modules/categories/domain/entities/category.entity';

function entity(id: string, name: string) {
  const now = new Date();
  return Category.rehydrate({ id, name, createdAt: now, updatedAt: now });
}

describe('Categories (e2e)', () => {
  let app: INestApplication;
  let repo: jest.Mocked<CategoryRepositoryPort>;

  beforeEach(async () => {
    repo = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByName: jest.fn(),
    } as any;

    const moduleRef = await Test.createTestingModule({
      imports: [CategoriesModule],
    })
      .overrideProvider(TOKENS.CATEGORIES_REPOSITORY)
      .useValue(repo)
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: false,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /v1/categories should validate', async () => {
    await request(app.getHttpServer())
      .post('/v1/categories')
      .send({ name: ' ' })
      .expect(400);
  });

  it('POST /v1/categories should create', async () => {
    repo.findByName.mockResolvedValue(null);
    repo.create.mockResolvedValue(entity('00000000-0000-4000-8000-000000000000', 'Eletrônicos'));

    const res = await request(app.getHttpServer())
      .post('/v1/categories')
      .send({ name: 'Eletrônicos' })
      .expect(201);

    expect(res.body.name).toBe('Eletrônicos');
  });

  it('GET /v1/categories/:id should reject invalid uuid', async () => {
    await request(app.getHttpServer())
      .get('/v1/categories/not-a-uuid')
      .expect(400);
  });
});
