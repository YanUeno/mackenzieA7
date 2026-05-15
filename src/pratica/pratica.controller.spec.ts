import { Test, TestingModule } from '@nestjs/testing';
import { PraticaController } from './pratica.controller';
import { PraticaService } from './pratica.service';

describe('PraticaController', () => {
  let controller: PraticaController;
  const praticaServiceMock = {
    criar: jest.fn(),
    listar: jest.fn(),
    estatisticas: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PraticaController],
      providers: [
        {
          provide: PraticaService,
          useValue: praticaServiceMock,
        },
      ],
    }).compile();

    controller = module.get<PraticaController>(PraticaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
