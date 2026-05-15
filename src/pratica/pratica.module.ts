import { Module } from '@nestjs/common';
import { PraticaService } from './pratica.service';
import { PraticaController } from './pratica.controller';

import { MongooseModule } from '@nestjs/mongoose';
import { Pratica, PraticaSchema } from './pratica.schema';

const usarMongo = process.env.USE_MONGO === 'true';

@Module({
  imports: usarMongo
    ? [
        MongooseModule.forFeature([
          {
            name: Pratica.name,
            schema: PraticaSchema,
          },
        ]),
      ]
    : [],

  controllers: [PraticaController],
  providers: [PraticaService],
})
export class PraticaModule {}
