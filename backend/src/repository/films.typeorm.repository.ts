import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';

import {
  FilmDto,
  FilmWithScheduleDto,
  ScheduleDto,
} from '../films/dto/films.dto';
import { FilmEntity } from './film.entity';
import { FilmsRepository } from './films.repository';
import { ScheduleEntity } from './schedule.entity';

@Injectable()
export class FilmsTypeormRepository implements FilmsRepository {
  constructor(
    @InjectRepository(FilmEntity)
    private readonly filmRepository: Repository<FilmEntity>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async findAll(): Promise<FilmDto[]> {
    const films = await this.filmRepository.find();
    return films.map((film) => this.toFilmDto(film));
  }

  async findById(id: string): Promise<FilmWithScheduleDto | null> {
    const film = await this.filmRepository.findOne({
      where: { id },
      relations: { schedule: true },
    });

    if (!film) {
      return null;
    }

    return {
      ...this.toFilmDto(film),
      schedule: film.schedule.map((session) => this.toScheduleDto(session)),
    };
  }

  async takeSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<boolean> {
    // Проверка занятости и запись — один условный UPDATE, поэтому два
    // параллельных заказа не могут занять одно и то же место. Оператор
    // && (array overlap) не даст условию совпасть, если хоть одно из
    // переданных мест уже есть в taken.
    //
    // ВАЖНО: postgres-драйвер TypeORM возвращает из query() кортеж
    // [rows, affectedCount], а не просто массив строк — даже когда
    // ничего не обновилось. Поэтому длину/наличие обновления нужно
    // проверять по rows, а не по самому результату query().
    const [rows]: [Array<{ id: string }>, number] = await this.dataSource.query(
      `UPDATE schedule
         SET taken = taken || $1::text[]
         WHERE id = $2 AND film_id = $3 AND NOT (taken && $1::text[])
         RETURNING id`,
      [seats, sessionId, filmId],
    );

    return rows.length > 0;
  }

  async releaseSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<void> {
    await this.dataSource.query(
      `UPDATE schedule
       SET taken = (
         SELECT COALESCE(array_agg(place), '{}')
         FROM unnest(taken) AS place
         WHERE place <> ALL($1::text[])
       )
       WHERE id = $2 AND film_id = $3`,
      [seats, sessionId, filmId],
    );
  }

  private toFilmDto(film: FilmEntity): FilmDto {
    return {
      id: film.id,
      rating: film.rating,
      director: film.director,
      tags: film.tags,
      image: film.image,
      cover: film.cover,
      title: film.title,
      about: film.about,
      description: film.description,
    };
  }

  private toScheduleDto(session: ScheduleEntity): ScheduleDto {
    return {
      id: session.id,
      daytime: session.daytime.toISOString(),
      hall: session.hall,
      rows: session.rows,
      seats: session.seats,
      price: session.price,
      taken: session.taken ?? [],
    };
  }
}
