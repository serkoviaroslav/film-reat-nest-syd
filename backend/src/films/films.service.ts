import { Injectable, NotFoundException } from '@nestjs/common';

import { ListResponseDto } from '../dto/list-response.dto';
import { FilmsRepository } from '../repository/films.repository';
import { FilmDto, ScheduleDto } from './dto/films.dto';

@Injectable()
export class FilmsService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async findAll(): Promise<ListResponseDto<FilmDto>> {
    const items = await this.filmsRepository.findAll();

    return { total: items.length, items };
  }

  async findSchedule(id: string): Promise<ListResponseDto<ScheduleDto>> {
    const film = await this.filmsRepository.findById(id);

    if (!film) {
      throw new NotFoundException(`Фильм с id ${id} не найден`);
    }

    return { total: film.schedule.length, items: film.schedule };
  }
}
