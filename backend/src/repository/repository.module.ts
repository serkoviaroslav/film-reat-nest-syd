import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Film, FilmSchema } from './film.schema';
import { FilmsMongoRepository } from './films.mongo.repository';
import { FilmsRepository } from './films.repository';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Film.name, schema: FilmSchema }]),
  ],
  providers: [{ provide: FilmsRepository, useClass: FilmsMongoRepository }],
  exports: [FilmsRepository],
})
export class RepositoryModule {}
