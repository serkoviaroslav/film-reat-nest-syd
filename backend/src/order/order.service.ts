import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { ListResponseDto } from '../dto/list-response.dto';
import { FilmWithScheduleDto } from '../films/dto/films.dto';
import { FilmsRepository } from '../repository/films.repository';
import { CreateOrderDto, OrderTicketDto } from './dto/order.dto';

@Injectable()
export class OrderService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async create(
    createOrderDto: CreateOrderDto,
  ): Promise<ListResponseDto<OrderTicketDto>> {
    const tickets = createOrderDto.tickets ?? [];

    if (tickets.length === 0) {
      throw new BadRequestException('Список билетов пуст');
    }

    const films = new Map<string, FilmWithScheduleDto>();
    const booking = new Map<string, string[]>();
    const items: OrderTicketDto[] = [];

    for (const ticket of tickets) {
      let film = films.get(ticket.film);

      if (!film) {
        film = await this.filmsRepository.findById(ticket.film);

        if (!film) {
          throw new NotFoundException(`Фильм с id ${ticket.film} не найден`);
        }

        films.set(ticket.film, film);
      }

      const session = film.schedule.find((item) => item.id === ticket.session);

      if (!session) {
        throw new NotFoundException(`Сеанс с id ${ticket.session} не найден`);
      }

      const place = `${ticket.row}:${ticket.seat}`;
      const key = `${film.id}:${session.id}`;
      const places = booking.get(key) ?? [];

      if (session.taken.includes(place) || places.includes(place)) {
        throw new BadRequestException(`Место ${place} уже забронировано`);
      }

      places.push(place);
      booking.set(key, places);

      items.push({
        id: randomUUID(),
        film: film.id,
        session: session.id,
        daytime: session.daytime,
        row: ticket.row,
        seat: ticket.seat,
        price: session.price,
      });
    }

    for (const [key, places] of booking) {
      const [filmId, sessionId] = key.split(':');
      await this.filmsRepository.takeSeats(filmId, sessionId, places);
    }

    return { total: items.length, items };
  }
}
