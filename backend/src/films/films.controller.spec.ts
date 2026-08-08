import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

describe('FilmsController', () => {
  const film = {
    id: '0e33c7f6-27a7-4aa0-8e61-65d7e5effecf',
    rating: 2.9,
    director: 'Итан Райт',
    tags: ['Документальный'],
    image: '/bg1s.jpg',
    cover: '/bg1c.jpg',
    title: 'Архитекторы общества',
    about: 'Краткое описание',
    description: 'Полное описание',
  };

  const schedule = {
    id: '7d5b0e40-8c2f-4d3e-9d0a-b8f4e0f01f45',
    daytime: '2026-08-08T10:00:00.000Z',
    hall: 0,
    rows: 5,
    seats: 10,
    price: 350,
    taken: [] as string[],
  };

  let controller: FilmsController;
  let filmsService: jest.Mocked<Pick<FilmsService, 'findAll' | 'findSchedule'>>;

  beforeEach(async () => {
    filmsService = {
      findAll: jest.fn(),
      findSchedule: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [{ provide: FilmsService, useValue: filmsService }],
    }).compile();

    controller = module.get<FilmsController>(FilmsController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('контроллер создан', () => {
    expect(controller).toBeDefined();
  });

  describe('GET /films', () => {
    it('возвращает список фильмов, полученный от сервиса', async () => {
      filmsService.findAll.mockResolvedValue({ total: 1, items: [film] });

      await expect(controller.findAll()).resolves.toEqual({
        total: 1,
        items: [film],
      });
    });

    it('обращается к сервису ровно один раз и без аргументов', async () => {
      filmsService.findAll.mockResolvedValue({ total: 0, items: [] });

      await controller.findAll();

      expect(filmsService.findAll).toHaveBeenCalledTimes(1);
      expect(filmsService.findAll).toHaveBeenCalledWith();
    });

    it('возвращает пустой список, если фильмов нет', async () => {
      filmsService.findAll.mockResolvedValue({ total: 0, items: [] });

      await expect(controller.findAll()).resolves.toEqual({
        total: 0,
        items: [],
      });
    });
  });

  describe('GET /films/:id/schedule', () => {
    it('возвращает расписание фильма, полученное от сервиса', async () => {
      filmsService.findSchedule.mockResolvedValue({
        total: 1,
        items: [schedule],
      });

      await expect(controller.findSchedule(film.id)).resolves.toEqual({
        total: 1,
        items: [schedule],
      });
    });

    it('передаёт сервису идентификатор фильма из параметра маршрута', async () => {
      filmsService.findSchedule.mockResolvedValue({ total: 0, items: [] });

      await controller.findSchedule(film.id);

      expect(filmsService.findSchedule).toHaveBeenCalledTimes(1);
      expect(filmsService.findSchedule).toHaveBeenCalledWith(film.id);
    });

    it('пробрасывает ошибку сервиса, если фильм не найден', async () => {
      filmsService.findSchedule.mockRejectedValue(
        new NotFoundException('Фильм не найден'),
      );

      await expect(controller.findSchedule('unknown-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
