import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { PraticaService } from './pratica.service';
import { Pratica } from './pratica.schema';

describe('PraticaService', () => {
  let service: PraticaService;
  const praticaModelMock = {
    create: jest.fn(),
    find: jest.fn(),
    countDocuments: jest.fn(),
    aggregate: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PraticaService,
        {
          provide: getModelToken(Pratica.name),
          useValue: praticaModelMock,
        },
      ],
    }).compile();

    service = module.get<PraticaService>(PraticaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
