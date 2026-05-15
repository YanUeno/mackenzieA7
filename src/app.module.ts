import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PraticaModule } from './pratica/pratica.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

const usarMongo = process.env.USE_MONGO === 'true';

@Module({
  imports: [
    ...(usarMongo
      ? [
          MongooseModule.forRoot(
            process.env.MONGODB_URI ??
              'mongodb://127.0.0.1:27017/sustentabilidade',
          ),
        ]
      : []),

    PraticaModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
