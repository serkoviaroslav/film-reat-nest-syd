import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { FilmEntity } from './film.entity';
import { FilmsRepository } from './films.repository';
import { FilmsTypeormRepository } from './films.typeorm.repository';
import { ScheduleEntity } from './schedule.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FilmEntity, ScheduleEntity])],
  providers: [{ provide: FilmsRepository, useClass: FilmsTypeormRepository }],
  exports: [FilmsRepository],
})
export class RepositoryModule {}
