import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AddressLookupModule } from '../../src/modules/address-lookup/address-lookup.module';
import { ViaCepServicePort } from '../../src/shared/contracts/via-cep-service.port';
import { TOKENS } from '../../src/shared/tokens/tokens';

describe('AddressLookup (e2e)', () => {
  let app: INestApplication;
  let viaCepService: jest.Mocked<ViaCepServicePort>;

  beforeEach(async () => {
    viaCepService = {
      lookup: jest.fn(),
      searchByAddress: jest.fn(),
    } as any;

    const moduleRef = await Test.createTestingModule({
      imports: [AddressLookupModule],
    })
      .overrideProvider(TOKENS.VIA_CEP_SERVICE)
      .useValue(viaCepService)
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

  it('GET /v1/address-lookup/search should return addresses', async () => {
    viaCepService.searchByAddress.mockResolvedValue([
      {
        zipCode: '01001-000',
        street: 'Praca da Se',
        complement: 'lado impar',
        district: 'Se',
        city: 'Sao Paulo',
        state: 'SP',
      },
    ]);

    const res = await request(app.getHttpServer())
      .get('/v1/address-lookup/search?state=SP&city=Sao%20Paulo&street=Domingos')
      .expect(200);

    expect(res.body).toEqual([
      {
        zipCode: '01001-000',
        street: 'Praca da Se',
        complement: 'lado impar',
        district: 'Se',
        city: 'Sao Paulo',
        state: 'SP',
      },
    ]);
  });

  it('GET /v1/address-lookup/search should return empty array', async () => {
    viaCepService.searchByAddress.mockResolvedValue([]);

    const res = await request(app.getHttpServer())
      .get('/v1/address-lookup/search?state=SP&city=Sao%20Paulo&street=Domingos')
      .expect(200);

    expect(res.body).toEqual([]);
  });

  it('GET /v1/address-lookup/search should return 400 for invalid UF', async () => {
    await request(app.getHttpServer())
      .get('/v1/address-lookup/search?state=XX&city=Sao%20Paulo&street=Domingos')
      .expect(400);
  });

  it('GET /v1/address-lookup/search should return 400 when city is missing', async () => {
    await request(app.getHttpServer())
      .get('/v1/address-lookup/search?state=SP&street=Domingos')
      .expect(400);
  });

  it('GET /v1/address-lookup/search should return 400 when street is missing', async () => {
    await request(app.getHttpServer())
      .get('/v1/address-lookup/search?state=SP&city=Sao%20Paulo')
      .expect(400);
  });

  it('GET /v1/address-lookup/search should return 400 when street has less than 2 chars', async () => {
    await request(app.getHttpServer())
      .get('/v1/address-lookup/search?state=SP&city=Sao%20Paulo&street=D')
      .expect(400);
  });
});
